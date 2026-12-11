import { Spinner } from "./ui/Feedback";

/** Full-screen loader for app start-up and lazy-loaded pages. */
function Loader() {
  return (
    <div className="grid min-h-[60vh] w-full place-items-center">
      <Spinner />
    </div>
  );
}
export default Loader;

interface SkeletonProps {
  width?: string;
  length?: number;
  height?: string;
  containerHeight?: string;
}

/** Stacked bars, used by the admin tables while they load. */
export const Skeleton = ({
  width = "unset",
  length = 3,
  height = "30px",
  containerHeight = "unset",
}: SkeletonProps) => (
  <div
    className="flex flex-col gap-2.5"
    style={{ width, height: containerHeight }}
  >
    {Array.from({ length }, (_, idx) => (
      <div
        key={idx}
        className="w-full animate-pulse rounded bg-zinc-200"
        style={{ height }}
      />
    ))}
  </div>
);
