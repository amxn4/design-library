import { type AnyFormApi, type DeepKeys, useField } from "@tanstack/react-form";
import type { ComponentProps, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { Field, FieldLabel } from "@/components/ui/field";
import { FormError } from "@/components/ui/forms/form-error";
import { type GetFormData } from "@/components/ui/forms/helpers";
import { Switch } from "@/components/ui/switch";

export type FormSwitchProps<TForm extends AnyFormApi> = Omit<ComponentProps<typeof Switch>, "name" | "form"> & {
    label?: ReactNode;
    form: TForm;
    name: DeepKeys<GetFormData<TForm>>;
    containerClassName?: string;
};

export const FormSwitch = <TForm extends AnyFormApi>({
    label,
    form,
    name,
    className,
    containerClassName,
    ...rest
}: FormSwitchProps<TForm>) => {
    const field = useField({
        form,
        name,
    });

    const errors = field.state.meta.errors[0];
    const error = typeof errors === "object" ? errors.message : errors;

    return (
        <Field data-invalid={error != undefined} className={cn("w-fit gap-1.5", containerClassName)}>
            <div className="flex cursor-pointer items-center gap-3">
                <Switch
                    id={field.name}
                    name={field.name}
                    checked={field.state.value as boolean}
                    onCheckedChange={field.handleChange}
                    onBlur={field.handleBlur}
                    aria-invalid={error != undefined}
                    className={className}
                    {...rest}
                />
                {label && (
                    <FieldLabel className="cursor-pointer" htmlFor={field.name}>
                        {label}
                    </FieldLabel>
                )}
            </div>
            <FormError form={form} name={name} />
        </Field>
    );
};
