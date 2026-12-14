// shadcn
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

//  ------------------------------ | AVATAR - COUNTER INDICATOR | ------------------------------  //

export function AvatarCounterIndicator() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="relative inline-block">
        <Avatar>
          <AvatarImage
            src="https://cdn.21st.dev/assets/localized/1c076ea7a3864b2bd954edf44e9dbe45c8d893884da090bb4027af9e44166116.jpg"
            alt="@shadcn"
          />
          <AvatarFallback>CN</AvatarFallback>
        </Avatar>
        <Badge className="absolute -top-1 -right-1 z-10 h-4 min-w-4 rounded-full bg-destructive px-1 text-[10px] font-medium text-white ring-2 ring-background">
          3
        </Badge>
      </div>
      <div className="relative inline-block">
        <Avatar>
          <AvatarImage
            src="https://cdn.21st.dev/assets/localized/d3705fa9cdd48b3ea4e97b7a86102e7ea1223592c8ca8e1fca43dc240f4153cc.jpg"
            alt="@alex"
          />
          <AvatarFallback>AL</AvatarFallback>
        </Avatar>
        <Badge className="absolute -top-1 -right-2 z-10 h-4 min-w-4 rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground ring-2 ring-background">
          12
        </Badge>
      </div>
      <div className="relative inline-block">
        <Avatar>
          <AvatarImage
            src="https://cdn.21st.dev/assets/localized/947775c48d263cb8a322ed721a63edbae655a885ef08269425cfc974bb40d817.jpg"
            alt="@sarah"
          />
          <AvatarFallback>SR</AvatarFallback>
        </Avatar>
        <Badge className="absolute -top-1 -right-3 z-10 h-4 min-w-4 rounded-full bg-primary px-1 text-[10px] font-medium text-primary-foreground ring-2 ring-background">
          99+
        </Badge>
      </div>
    </div>
  );
}

export default AvatarCounterIndicator;
