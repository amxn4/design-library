import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function AvatarWithStatusDemo() {
  return (
    <div className="flex items-center gap-3">
      {/* Online */}
      <div className="relative">
        <Avatar>
          <AvatarImage
            alt="@shadcn"
            src="https://cdn.21st.dev/assets/localized/513d06f542692036ff0bb17938f04b3efd60567ba2cae08049469d21f18e0524.jpg"
          />
          <AvatarFallback>CN</AvatarFallback>
        </Avatar>
        <div className="absolute right-0 bottom-0 size-2 rounded-full bg-green-500 ring-2 ring-background" />
      </div>

      {/* DND */}
      <div className="relative">
        <Avatar>
          <AvatarImage
            alt="@shadcn"
            src="https://cdn.21st.dev/assets/localized/513d06f542692036ff0bb17938f04b3efd60567ba2cae08049469d21f18e0524.jpg"
          />
          <AvatarFallback>CN</AvatarFallback>
        </Avatar>
        <div className="absolute right-0 bottom-0 size-2 rounded-full bg-red-500 ring-2 ring-background" />
      </div>

      {/* Busy */}
      <div className="relative">
        <Avatar>
          <AvatarImage
            alt="@shadcn"
            src="https://cdn.21st.dev/assets/localized/513d06f542692036ff0bb17938f04b3efd60567ba2cae08049469d21f18e0524.jpg"
          />
          <AvatarFallback>CN</AvatarFallback>
        </Avatar>
        <div className="absolute right-0 bottom-0 size-2 rounded-full bg-yellow-500 ring-2 ring-background" />
      </div>

      {/* Offline */}
      <div className="relative">
        <Avatar>
          <AvatarImage
            alt="@shadcn"
            src="https://cdn.21st.dev/assets/localized/513d06f542692036ff0bb17938f04b3efd60567ba2cae08049469d21f18e0524.jpg"
          />
          <AvatarFallback>CN</AvatarFallback>
        </Avatar>
        <div className="absolute right-0 bottom-0 size-2 rounded-full border-2 border-muted-foreground bg-background ring-2 ring-background" />
      </div>
    </div>
  );
}
