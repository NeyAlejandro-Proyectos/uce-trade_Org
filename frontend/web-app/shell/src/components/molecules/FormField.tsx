import type { FieldValues, Path, UseFormReturn } from 'react-hook-form';
import TextInput from '../atoms/TextInput';

type Props<T extends FieldValues> = {
    form: UseFormReturn<T>;
    name: Path<T>;
    label: string;
    type?: string;
    placeholder?: string;
    hint?: string;
    multiline?: boolean;
    rows?: number;
};

export default function FormField<T extends FieldValues>({ form, name, label, type = 'text', placeholder, hint, multiline, rows }: Props<T>) {
    const { ref, ...rest } = form.register(name);
    const error = form.formState.errors[name];

    return (
        <TextInput
            label={label}
            type={type}
            placeholder={placeholder}
            {...rest}
            inputRef={ref}
            error={!!error}
            helperText={(error?.message as string | undefined) ?? hint}
            multiline={multiline}
            rows={rows}
        />
    );
}