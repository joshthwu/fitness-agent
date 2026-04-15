import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { inbodyApi } from "@/lib/api";
import type { InBodyLog, InBodyLogCreate } from "@/types";

const emptyForm: InBodyLogCreate = {
  measured_at: new Date().toISOString().slice(0, 10),
  weight_kg: 0,
  skeletal_muscle_mass_kg: 0,
  body_fat_percentage: 0,
  bmi: null,
  notes: null,
};

export default function InBodyPage() {
  const [logs, setLogs] = useState<InBodyLog[]>([]);
  const [form, setForm] = useState<InBodyLogCreate>({ ...emptyForm });
  const [editId, setEditId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);

  const load = () => inbodyApi.list().then(setLogs);
  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (editId) {
      await inbodyApi.update(editId, form);
    } else {
      await inbodyApi.create(form);
    }
    setOpen(false);
    setForm({ ...emptyForm });
    setEditId(null);
    load();
  };

  const handleEdit = (log: InBodyLog) => {
    setEditId(log.id);
    setForm({
      measured_at: log.measured_at,
      weight_kg: log.weight_kg,
      skeletal_muscle_mass_kg: log.skeletal_muscle_mass_kg,
      body_fat_percentage: log.body_fat_percentage,
      bmi: log.bmi,
      notes: log.notes,
    });
    setOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("確定要刪除？")) return;
    await inbodyApi.delete(id);
    load();
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>InBody 紀錄</CardTitle>
          <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setEditId(null); setForm({ ...emptyForm }); } }}>
            <DialogTrigger asChild>
              <Button>新增量測</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editId ? "編輯量測" : "新增量測"}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>日期</Label>
                    <Input type="date" value={form.measured_at} onChange={(e) => setForm({ ...form, measured_at: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label>體重 (kg)</Label>
                    <Input type="number" step="0.1" value={form.weight_kg || ""} onChange={(e) => setForm({ ...form, weight_kg: Number(e.target.value) })} />
                  </div>
                  <div className="space-y-2">
                    <Label>骨骼肌重 (kg)</Label>
                    <Input type="number" step="0.1" value={form.skeletal_muscle_mass_kg || ""} onChange={(e) => setForm({ ...form, skeletal_muscle_mass_kg: Number(e.target.value) })} />
                  </div>
                  <div className="space-y-2">
                    <Label>體脂率 (%)</Label>
                    <Input type="number" step="0.1" value={form.body_fat_percentage || ""} onChange={(e) => setForm({ ...form, body_fat_percentage: Number(e.target.value) })} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>備註</Label>
                  <Textarea value={form.notes ?? ""} onChange={(e) => setForm({ ...form, notes: e.target.value || null })} />
                </div>
                <Button onClick={handleSave} className="w-full">儲存</Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>日期</TableHead>
                <TableHead>體重</TableHead>
                <TableHead>骨骼肌重</TableHead>
                <TableHead>體脂率</TableHead>
                <TableHead>備註</TableHead>
                <TableHead className="w-24">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log.id}>
                  <TableCell>{log.measured_at}</TableCell>
                  <TableCell>{log.weight_kg} kg</TableCell>
                  <TableCell>{log.skeletal_muscle_mass_kg} kg</TableCell>
                  <TableCell>{log.body_fat_percentage}%</TableCell>
                  <TableCell className="max-w-32 truncate">{log.notes}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(log)}>編輯</Button>
                      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDelete(log.id)}>刪除</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {logs.length === 0 && (
                <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">尚無紀錄</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
