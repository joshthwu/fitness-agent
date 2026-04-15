import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { workoutsApi } from "@/lib/api";
import type { WorkoutSet, WorkoutSetCreate } from "@/types";
import { MUSCLE_GROUPS, MUSCLE_GROUP_LABELS } from "@/types";

const emptyForm: WorkoutSetCreate = {
  performed_at: new Date().toISOString().slice(0, 10),
  muscle_group: "chest",
  exercise_name: "",
  set_number: null,
  weight_kg: null,
  reps: null,
  rpe: null,
  notes: null,
};

export default function WorkoutsPage() {
  const [sets, setSets] = useState<WorkoutSet[]>([]);
  const [form, setForm] = useState<WorkoutSetCreate>({ ...emptyForm });
  const [editId, setEditId] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [filterMuscle, setFilterMuscle] = useState<string>("");

  const load = () => workoutsApi.list(filterMuscle ? { muscle_group: filterMuscle } : undefined).then(setSets);
  useEffect(() => { load(); }, [filterMuscle]);

  const handleSave = async () => {
    if (editId) {
      await workoutsApi.update(editId, form);
    } else {
      await workoutsApi.create(form);
    }
    setOpen(false);
    setForm({ ...emptyForm });
    setEditId(null);
    load();
  };

  const handleEdit = (ws: WorkoutSet) => {
    setEditId(ws.id);
    setForm({
      performed_at: ws.performed_at,
      muscle_group: ws.muscle_group,
      exercise_name: ws.exercise_name,
      set_number: ws.set_number,
      weight_kg: ws.weight_kg,
      reps: ws.reps,
      rpe: ws.rpe,
      notes: ws.notes,
    });
    setOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("確定要刪除？")) return;
    await workoutsApi.delete(id);
    load();
  };

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>訓練紀錄</CardTitle>
          <div className="flex gap-2 items-center">
            <select
              className="border rounded px-2 py-1 text-sm"
              value={filterMuscle}
              onChange={(e) => setFilterMuscle(e.target.value)}
            >
              <option value="">全部肌群</option>
              {MUSCLE_GROUPS.map((mg) => (
                <option key={mg} value={mg}>{MUSCLE_GROUP_LABELS[mg]}</option>
              ))}
            </select>
            <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setEditId(null); setForm({ ...emptyForm }); } }}>
              <DialogTrigger asChild>
                <Button>新增訓練</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{editId ? "編輯訓練" : "新增訓練"}</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>日期</Label>
                      <Input type="date" value={form.performed_at} onChange={(e) => setForm({ ...form, performed_at: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label>肌群</Label>
                      <select
                        className="border rounded px-3 py-2 w-full text-sm"
                        value={form.muscle_group}
                        onChange={(e) => setForm({ ...form, muscle_group: e.target.value })}
                      >
                        {MUSCLE_GROUPS.map((mg) => (
                          <option key={mg} value={mg}>{MUSCLE_GROUP_LABELS[mg]}</option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2 col-span-2">
                      <Label>動作名稱</Label>
                      <Input value={form.exercise_name} placeholder="例：啞鈴臥推" onChange={(e) => setForm({ ...form, exercise_name: e.target.value })} />
                    </div>
                    <div className="space-y-2">
                      <Label>第幾組</Label>
                      <Input type="number" value={form.set_number ?? ""} onChange={(e) => setForm({ ...form, set_number: e.target.value ? Number(e.target.value) : null })} />
                    </div>
                    <div className="space-y-2">
                      <Label>重量 (kg)</Label>
                      <Input type="number" step="0.5" value={form.weight_kg ?? ""} onChange={(e) => setForm({ ...form, weight_kg: e.target.value ? Number(e.target.value) : null })} />
                    </div>
                    <div className="space-y-2">
                      <Label>次數</Label>
                      <Input type="number" value={form.reps ?? ""} onChange={(e) => setForm({ ...form, reps: e.target.value ? Number(e.target.value) : null })} />
                    </div>
                    <div className="space-y-2">
                      <Label>RPE (1-10)</Label>
                      <Input type="number" min={1} max={10} value={form.rpe ?? ""} onChange={(e) => setForm({ ...form, rpe: e.target.value ? Number(e.target.value) : null })} />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>備註</Label>
                    <Textarea value={form.notes ?? ""} onChange={(e) => setForm({ ...form, notes: e.target.value || null })} />
                  </div>
                  <Button onClick={handleSave} className="w-full" disabled={!form.exercise_name}>儲存</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>日期</TableHead>
                <TableHead>肌群</TableHead>
                <TableHead>動作</TableHead>
                <TableHead>組</TableHead>
                <TableHead>重量</TableHead>
                <TableHead>次數</TableHead>
                <TableHead>RPE</TableHead>
                <TableHead>備註</TableHead>
                <TableHead className="w-24">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sets.map((ws) => (
                <TableRow key={ws.id}>
                  <TableCell>{ws.performed_at}</TableCell>
                  <TableCell><Badge variant="secondary">{MUSCLE_GROUP_LABELS[ws.muscle_group] ?? ws.muscle_group}</Badge></TableCell>
                  <TableCell>{ws.exercise_name}</TableCell>
                  <TableCell>{ws.set_number}</TableCell>
                  <TableCell>{ws.weight_kg != null ? `${ws.weight_kg} kg` : "-"}</TableCell>
                  <TableCell>{ws.reps ?? "-"}</TableCell>
                  <TableCell>{ws.rpe ?? "-"}</TableCell>
                  <TableCell className="max-w-32 truncate">{ws.notes}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(ws)}>編輯</Button>
                      <Button variant="ghost" size="sm" className="text-destructive" onClick={() => handleDelete(ws.id)}>刪除</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {sets.length === 0 && (
                <TableRow><TableCell colSpan={9} className="text-center text-muted-foreground">尚無紀錄</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
