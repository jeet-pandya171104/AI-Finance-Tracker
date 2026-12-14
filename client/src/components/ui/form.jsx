import { Form as FormPrimitive } from '@base-ui/react/form';
import { cn } from '@/lib/utils';

function Form({ className, ...props }) {
  return (
    <FormPrimitive
      data-slot="form"
      className={cn('grid gap-6', className)}
      {...props}
    />
  );
}

export { Form };
