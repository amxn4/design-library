import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Field, FieldLabel, FieldTitle } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export function Pattern() {
  return (
    <RadioGroup defaultValue="emma" className="w-full max-w-xs">
      <FieldLabel htmlFor="emma-wilson" className="p-0!">
        <Field orientation="horizontal">
          <FieldTitle className="flex items-center gap-2">
            <Avatar>
              <AvatarImage
                src="https://cdn.21st.dev/assets/mirror/92/92027558648d9e744a010e89045f10ea3077655c44e50b8f65268d57608ffa20.jpg"
                alt="Emma Wilson"
              />
              <AvatarFallback>EW</AvatarFallback>
            </Avatar>
            <div className="flex flex-col items-start">
              <span className="text-sm font-semibold">Emma Wilson</span>
              <span className="text-muted-foreground text-xs">@emmawilson</span>
            </div>
          </FieldTitle>
          <RadioGroupItem value="emma" id="emma-wilson" />
        </Field>
      </FieldLabel>
      <FieldLabel htmlFor="john-doe" className="p-0!">
        <Field orientation="horizontal">
          <FieldTitle className="flex items-center gap-2">
            <Avatar>
              <AvatarImage
                src="https://cdn.21st.dev/assets/mirror/fd/fdeb71ecb07183abb93b981b6fe5e68ca355989e21e74d5789e1c5e4d109f3f8.jpg"
                alt="John Doe"
              />
              <AvatarFallback>JD</AvatarFallback>
            </Avatar>
            <div className="flex flex-col items-start">
              <span className="text-sm font-semibold">John Doe</span>
              <span className="text-muted-foreground text-xs">@johndoe</span>
            </div>
          </FieldTitle>
          <RadioGroupItem value="john" id="john-doe" />
        </Field>
      </FieldLabel>
    </RadioGroup>
  );
}
export default Pattern;
