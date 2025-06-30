import {Header} from "@/components/ui/header";

export default function MainLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <div className="container mx-auto px-4 md:px-6 lg:px-8">
            <Header/>
            <main
                className={"px-4"}
            >
                {children}
            </main>
        </div>
    );
}
