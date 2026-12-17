'use client';

import { useState } from 'react';
import { PhoneRender } from '@/components/PhoneRender';
import type { DeviceColor } from '@/data/catalog';

/** The one interactive part of a phone page: pick a finish and see it. */
export function PhoneColors({ deviceId, colors, fold }: { deviceId: string; colors: DeviceColor[]; fold?: boolean }) {
  const [colorId, setColorId] = useState(colors[0]?.id);
  const color = colors.find((c) => c.id === colorId) ?? colors[0];
  return (
    <div>
      <div className="flex aspect-[4/5] max-h-[520px] w-full items-center justify-center rounded-xl bg-sunken">
        <PhoneRender key={color.id} deviceId={deviceId} color={color.hex} fold={fold} className="h-[78%] w-auto motion-safe:animate-fade" />
      </div>
      <fieldset className="mt-5">
        <legend className="mb-3 text-sm font-semibold">
          Colour <span className="ml-1 font-normal text-muted">{color.name}</span>
        </legend>
        <div className="flex flex-wrap gap-3">
          {colors.map((c) => (
            <label key={c.id} className="relative cursor-pointer" title={c.name}>
              <input type="radio" name="phone-color" className="peer sr-only" checked={colorId === c.id} onChange={() => setColorId(c.id)} />
              <span className="sr-only">{c.name}</span>
              <span
                aria-hidden="true"
                className="block h-11 w-11 rounded-full border border-line-strong ring-offset-[3px] ring-offset-bg transition-shadow duration-fast peer-checked:ring-2 peer-checked:ring-selected peer-focus-visible:shadow-focus"
                style={{ background: c.hex }}
              />
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}
