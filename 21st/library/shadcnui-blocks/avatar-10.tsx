import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function AvatarRing() {
  return (
    <div className="flex items-center gap-4">
      <Avatar className="ring-2 ring-ring ring-offset-2 ring-offset-background">
        <AvatarImage
          alt="@shadcn"
          src="https://cdn.21st.dev/assets/localized/513d06f542692036ff0bb17938f04b3efd60567ba2cae08049469d21f18e0524.jpg"
        />
        <AvatarFallback className="rounded-none">ER</AvatarFallback>
      </Avatar>
      <Avatar className="ring-2 ring-green-500 ring-offset-2 ring-offset-background">
        <AvatarImage
          alt="@evilrabbit"
          src="https://cdn.21st.dev/assets/localized/b881fc6e5d91d95f912abd2f45508332c7a398d9dd53c136c6c0a2d500c8fc7e.png"
        />
        <AvatarFallback className="rounded-md">LR</AvatarFallback>
      </Avatar>
      <div className="rounded-full bg-gradient-to-b from-red-500 to-blue-500 p-1">
        <Avatar className="ring-2 ring-background">
          <AvatarImage
            alt="@evilrabbit"
            src="https://cdn.21st.dev/assets/localized/ef407ec862dd072b8624fad7a331df80f56694e98bc1d89b0feb0ea0185e8954.png"
          />
          <AvatarFallback>CN</AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
}
