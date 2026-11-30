"use client";

export default function LocalizedPair({
  id,
  labelEn,
  labelFr,
  valueEn,
  valueFr,
  onChangeEn,
  onChangeFr,
  multiline = false,
  disabled,
}: {
  id: string;
  labelEn: string;
  labelFr: string;
  valueEn: string;
  valueFr: string;
  onChangeEn: (value: string) => void;
  onChangeFr: (value: string) => void;
  multiline?: boolean;
  disabled?: boolean;
}) {
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div>
        <label htmlFor={`${id}-en`}>{labelEn}</label>
        {multiline ? (
          <textarea
            id={`${id}-en`}
            rows={4}
            value={valueEn}
            onChange={(event) => onChangeEn(event.target.value)}
            disabled={disabled}
            required
          />
        ) : (
          <input
            id={`${id}-en`}
            value={valueEn}
            onChange={(event) => onChangeEn(event.target.value)}
            disabled={disabled}
            required
          />
        )}
      </div>
      <div>
        <label htmlFor={`${id}-fr`}>{labelFr}</label>
        {multiline ? (
          <textarea
            id={`${id}-fr`}
            rows={4}
            value={valueFr}
            onChange={(event) => onChangeFr(event.target.value)}
            disabled={disabled}
            required
          />
        ) : (
          <input
            id={`${id}-fr`}
            value={valueFr}
            onChange={(event) => onChangeFr(event.target.value)}
            disabled={disabled}
            required
          />
        )}
      </div>
    </div>
  );
}
