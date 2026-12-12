import { ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function CookieConsent3() {
    return (
        <Card className="w-full max-w-112.5">
            <CardHeader className="grid-cols-[auto_1fr] items-start gap-3.5 text-start">
                <div className="bg-muted text-primary hidden size-10 items-center justify-center rounded-md sm:flex">
                    <ShieldCheck className="size-5" />
                </div>
                <div className="flex flex-col gap-1">
                    <CardTitle className="text-base font-medium">Cookie Preferences</CardTitle>
                    <CardDescription className="text-xs leading-relaxed sm:text-sm">
                        Our site uses cookies to customize experience and analyze visitor traffic. Choose your preferred
                        options.
                    </CardDescription>
                </div>
            </CardHeader>
            <CardContent className="flex items-center gap-2 pt-0 sm:ps-17.5">
                <Button size="sm" className="flex-1 cursor-pointer sm:flex-none">
                    Accept All
                </Button>
                <Button size="sm" variant="outline" className="flex-1 cursor-pointer sm:flex-none">
                    Customize
                </Button>
            </CardContent>
        </Card>
    );
}
