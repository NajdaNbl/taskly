import { getTopPriorityDots } from '../utils/calendarDates';

export default function TaskPriorityDots({
  tasks = [],
  onDarkBg = false,
  dotSizeClass = 'size-[5px]',
  className = '',
}) {
  const dots = getTopPriorityDots(tasks, 3);
  if (dots.length === 0) return null;

  return (
    <div
      className={`flex items-center justify-center gap-[3px] ${className}`}
      aria-hidden="true"
    >
      {dots.map((dot) => (
        <span
          key={dot.id}
          className={`rounded-full ${dotSizeClass}`}
          style={{
            backgroundColor: onDarkBg ? dot.darkBgColor : dot.lightBgColor,
          }}
        />
      ))}
    </div>
  );
}
