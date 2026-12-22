"use client";

import { Choice, Labelled, Select } from "@/components/ui/controls";
import { useHub } from "@/state/hub";
import { GRADES, LEVELS } from "@/types";

const LEVEL_OPTIONS = LEVELS.map((level) => ({ value: level, label: level }));

/** Grade, level and topic. Shared by the tools, the textbook and the settings. */
export function ClassFields({ topic = true }: { topic?: boolean }) {
  const { t, profile, setProfile } = useHub();
  return (
    <div className="space-y-5">
      {topic && (
        <Labelled label={t.common.topic}>
          {(id) => (
            <input
              id={id}
              value={profile.topic}
              maxLength={160}
              placeholder={t.teacher.topicPlaceholder}
              onChange={(e) => setProfile({ topic: e.target.value })}
              className="field h-12 text-lg"
            />
          )}
        </Labelled>
      )}
      <div className="grid grid-cols-[5.5rem_1fr] gap-4">
        <Select label={t.common.grade} value={profile.grade} options={GRADES} onChange={(grade) => setProfile({ grade })} />
        <Choice even label={t.common.level} value={profile.level} options={LEVEL_OPTIONS} onChange={(level) => setProfile({ level })} />
      </div>
    </div>
  );
}
