import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ICON_OPTIONS = ["🎁", "🎮", "☕", "🍕", "🎬", "📱", "🏖️", "🛍️", "🎧", "🍫", "🎂", "🌟"];

interface AddRewardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: { title: string; description?: string; icon: string; requiredPoints: number }) => Promise<void>;
}

export function AddRewardModal({ isOpen, onClose, onAdd }: AddRewardModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("🎁");
  const [points, setPoints] = useState(100);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim() || points < 1) return;
    setSaving(true);
    await onAdd({ title: title.trim(), description: description.trim() || undefined, icon, requiredPoints: points });
    setSaving(false);
    setTitle("");
    setDescription("");
    setIcon("🎁");
    setPoints(100);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">إضافة مكافأة جديدة 🎁</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Icon selection */}
          <div>
            <Label className="mb-2 block">اختر أيقونة</Label>
            <div className="flex flex-wrap gap-2">
              {ICON_OPTIONS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setIcon(emoji)}
                  className={`text-2xl p-2 rounded-lg border transition-all ${
                    icon === emoji ? "border-primary bg-primary/10 scale-110" : "border-border hover:border-primary/50"
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div>
            <Label htmlFor="reward-title">اسم المكافأة</Label>
            <Input
              id="reward-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: استراحة قهوة ☕"
              maxLength={100}
              className="mt-1"
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="reward-desc">الوصف (اختياري)</Label>
            <Input
              id="reward-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="تفاصيل إضافية..."
              maxLength={200}
              className="mt-1"
            />
          </div>

          {/* Points */}
          <div>
            <Label htmlFor="reward-points">النقاط المطلوبة</Label>
            <Input
              id="reward-points"
              type="number"
              min={1}
              max={100000}
              value={points}
              onChange={(e) => setPoints(Math.max(1, parseInt(e.target.value) || 1))}
              className="mt-1"
            />
            <p className="text-xs text-muted-foreground mt-1">
              ستتمكن من استلام المكافأة عند جمع هذا العدد من النقاط
            </p>
          </div>

          <div className="flex gap-2 pt-2">
            <Button onClick={handleSubmit} disabled={!title.trim() || saving} className="flex-1">
              {saving ? "جاري الحفظ..." : "إضافة المكافأة"}
            </Button>
            <Button variant="outline" onClick={onClose}>
              إلغاء
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
