import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { profileApi } from "@/lib/api";
import type { ProfileUpdate } from "@/types";

export default function ProfilePage() {
  const [form, setForm] = useState<ProfileUpdate>({
    username: "",
    age: null,
    gender: null,
    height_cm: null,
    fitness_goal: null,
    notes: null,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    profileApi
      .get()
      .then((p) =>
        setForm({
          username: p.username,
          age: p.age,
          gender: p.gender,
          height_cm: p.height_cm,
          fitness_goal: p.fitness_goal,
          notes: p.notes,
        })
      )
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async () => {
    setSaving(true);
    setMessage("");
    try {
      await profileApi.update(form);
      setMessage("已儲存");
    } catch (e) {
      setMessage(`錯誤: ${e}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="p-8">載入中...</div>;

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>個人檔案</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>用戶名</Label>
              <Input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>年齡</Label>
              <Input
                type="number"
                value={form.age ?? ""}
                onChange={(e) =>
                  setForm({ ...form, age: e.target.value ? Number(e.target.value) : null })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>性別</Label>
              <Input
                value={form.gender ?? ""}
                placeholder="male / female / other"
                onChange={(e) => setForm({ ...form, gender: e.target.value || null })}
              />
            </div>
            <div className="space-y-2">
              <Label>身高 (cm)</Label>
              <Input
                type="number"
                value={form.height_cm ?? ""}
                onChange={(e) =>
                  setForm({ ...form, height_cm: e.target.value ? Number(e.target.value) : null })
                }
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label>健身目標</Label>
            <Input
              value={form.fitness_goal ?? ""}
              placeholder="增肌 / 減脂 / 維持"
              onChange={(e) => setForm({ ...form, fitness_goal: e.target.value || null })}
            />
          </div>
          <div className="space-y-2">
            <Label>備註</Label>
            <Textarea
              value={form.notes ?? ""}
              placeholder="例如：左肩舊傷、偏好早上訓練、素食者..."
              rows={4}
              onChange={(e) => setForm({ ...form, notes: e.target.value || null })}
            />
          </div>
          <div className="flex items-center gap-4">
            <Button onClick={handleSave} disabled={saving || !form.username}>
              {saving ? "儲存中..." : "儲存"}
            </Button>
            {message && <span className="text-sm text-muted-foreground">{message}</span>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
