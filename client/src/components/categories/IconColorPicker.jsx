// client/src/components/categories/IconColorPicker.jsx
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { CATEGORY_ICONS, CATEGORY_COLORS, getCategoryIcon } from '@/constants/categoryPresets.js';

export const IconColorPicker = ({ icon, color, onIconChange, onColorChange }) => (
  <div className="space-y-4">
    <div className="space-y-2">
      <Label>Color</Label>
      <div className="flex flex-wrap gap-2">
        {CATEGORY_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onColorChange(c)}
            className={cn(
              'h-7 w-7 rounded-full border-2 transition-transform',
              color === c
                ? 'scale-110 border-foreground'
                : 'border-transparent hover:scale-105'
            )}
            style={{ backgroundColor: c }}
            aria-label={`Pick color ${c}`}
          />
        ))}
      </div>
    </div>

    <div className="space-y-2">
      <Label>Icon</Label>
      <div className="grid max-h-48 grid-cols-8 gap-1.5 overflow-y-auto rounded-md border p-2">
        {CATEGORY_ICONS.map((name) => {
          const Icon = getCategoryIcon(name);
          const selected = icon === name;
          return (
            <button
              key={name}
              type="button"
              onClick={() => onIconChange(name)}
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-md border transition-colors',
                selected
                  ? 'border-foreground bg-accent'
                  : 'border-transparent hover:bg-accent/50'
              )}
              aria-label={`Pick icon ${name}`}
            >
              <Icon className="h-4 w-4" style={{ color }} />
            </button>
          );
        })}
      </div>
    </div>
  </div>
);