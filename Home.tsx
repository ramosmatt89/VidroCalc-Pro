import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalculadoraVidroGeral } from "@/components/CalculadoraVidroGeral";
import { CalculadoraBox } from "@/components/CalculadoraBox";

export default function Home() {
  return (
    <div className="min-h-screen bg-background p-4 md:p-6 font-sans flex flex-col items-center">
      <div className="w-full max-w-[480px] space-y-4 h-[90vh] flex flex-col">
        <header className="text-center py-4 shrink-0">
          <h1 className="text-3xl font-bold text-primary tracking-tight" data-testid="heading-title">VidroCalc PRO</h1>
          <p className="text-muted-foreground text-sm font-medium" data-testid="text-subtitle">by Avanzo Media</p>
        </header>

        <div className="flex-1 overflow-y-auto pr-1 custom-scrollbar">
          <Tabs defaultValue="geral" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4 p-1 bg-muted rounded-xl h-auto">
              <TabsTrigger 
                value="geral" 
                className="text-sm py-2 rounded-lg transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-semibold"
                data-testid="tab-geral"
              >
                Geral
              </TabsTrigger>
              <TabsTrigger 
                value="box" 
                className="text-sm py-2 rounded-lg transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-semibold"
                data-testid="tab-box"
              >
                Box
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="geral" className="mt-0 outline-none">
              <CalculadoraVidroGeral />
            </TabsContent>
            <TabsContent value="box" className="mt-0 outline-none">
              <CalculadoraBox />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}