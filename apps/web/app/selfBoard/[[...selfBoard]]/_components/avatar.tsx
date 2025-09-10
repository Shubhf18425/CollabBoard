const IMAGE_SIZE = 48;

export function Avatar({ src, name }: { src: string; name: string }) {
  return (
    <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gray-200">
      <img
        src={src}
        alt={name}
        height={IMAGE_SIZE}
        width={IMAGE_SIZE}
        className="h-full w-full rounded-full object-cover"
      />
      <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-gray-800 px-2 py-1 text-xs text-white opacity-0 transition-opacity hover:opacity-100">
        {name}
      </span>
    </div>
  );
}
