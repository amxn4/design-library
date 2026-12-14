import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Indicator, IndicatorBadge } from "@/components/ui/indicator";

export default function IndicatorPulseDemo() {
  return (
    <div className="flex items-center gap-8">
      <Indicator shape="circle">
        <Avatar size="lg">
          <AvatarImage src="https://i.pravatar.cc/150?img=47" alt="Ivy Turner" />
          <AvatarFallback>IT</AvatarFallback>
        </Avatar>
        <IndicatorBadge dot tone="success" effect="pulse" position="bottom-right" label="Online" />
      </Indicator>
      <Indicator shape="circle">
        <Avatar size="lg">
          <AvatarImage src="https://i.pravatar.cc/150?img=53" alt="Owen Hale" />
          <AvatarFallback>OH</AvatarFallback>
        </Avatar>
        <IndicatorBadge count={2} effect="pulse" label="2 new messages" />
      </Indicator>
      <Indicator shape="circle">
        <Avatar size="lg">
          <AvatarImage src="https://i.pravatar.cc/150?img=58" alt="Ruby Lane" />
          <AvatarFallback>RL</AvatarFallback>
        </Avatar>
        <IndicatorBadge dot tone="info" effect="pulse" label="Recording" />
      </Indicator>
    </div>
  );
}
