import { Loader2Icon } from "lucide-react"

import {Button, ButtonProps} from "@/components/ui/button"

type ButtonWithLoaderProps = ButtonProps & {
    children: React.ReactNode;
    loading?: boolean;
    withText?: boolean;
}
export function ButtonWithLoader(props: ButtonWithLoaderProps) {
    return (
        <Button {...props} disabled={props.disabled || props.loading}>
            {props.loading ? (<><Loader2Icon className="animate-spin" /> Please wait...</>) : props.children}
        </Button>
    )
}