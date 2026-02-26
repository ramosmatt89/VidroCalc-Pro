import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FileDown, Calculator, Save, RefreshCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { gerarPDFGeral } from "@/lib/pdf";

export function CalculadoraVidroGeral() {
  const { toast } = useToast();
  const [data, setData] = useState({
    cliente: "",
    largura: "",
    altura: "",
    quantidade: "1",
    tipoVidro: "Incolor 8mm temperado",
    precoM2: "",
    ferragens: "0",
    desperdicio: "0",
    margemLucro: "50"
  });

  const [resultado, setResultado] = useState<any>(null);

  useEffect(() => {
    const saved = localStorage.getItem("vidrocalc-geral");
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const calcular = () => {
    const l = parseFloat(data.largura.replace(',', '.'));
    const a = parseFloat(data.altura.replace(',', '.'));
    const qtd = parseInt(data.quantidade);
    const preco = parseFloat(data.precoM2.replace(',', '.'));
    const ferragens = parseFloat(data.ferragens.replace(',', '.'));
    const desp = parseFloat(data.desperdicio.replace(',', '.'));
    const margem = parseFloat(data.margemLucro.replace(',', '.'));

    if (isNaN(l) || isNaN(a) || isNaN(preco)) {
      toast({
        title: "Erro de preenchimento",
        description: "Preencha as medidas e o preço do vidro.",
        variant: "destructive"
      });
      return;
    }

    const areaUnitaria = l * a;
    const areaTotal = areaUnitaria * qtd;
    const areaComDesp = areaTotal * (1 + (desp / 100));
    
    const custoVidro = areaComDesp * preco;
    const custoTotal = custoVidro + ferragens;
    const precoVenda = custoTotal * (1 + (margem / 100));
    const lucro = precoVenda - custoTotal;

    const res = {
      areaTotal,
      areaComDesp,
      custoVidro,
      custoTotal,
      precoVenda,
      lucro
    };

    setResultado(res);
    localStorage.setItem("vidrocalc-geral", JSON.stringify(data));
    
    toast({
      title: "Cálculo realizado com sucesso!",
      description: "Resultados atualizados."
    });
  };

  const limpar = () => {
    setData({
      cliente: "",
      largura: "",
      altura: "",
      quantidade: "1",
      tipoVidro: "Incolor 8mm temperado",
      precoM2: "",
      ferragens: "0",
      desperdicio: "0",
      margemLucro: "50"
    });
    setResultado(null);
  };

  const exportarPDF = () => {
    if (!resultado) {
      calcular();
    }
    setTimeout(() => {
      gerarPDFGeral(data, resultado || ({} as any));
      toast({
        title: "PDF Gerado",
        description: "O orçamento foi baixado."
      });
    }, 100);
  };

  return (
    <div className="space-y-4">
      <Card className="border shadow-md bg-card">
        <CardContent className="space-y-4 pt-6">
          <div className="space-y-1">
            <Label htmlFor="cliente" className="text-foreground/70">Cliente / Obra</Label>
            <Input id="cliente" name="cliente" value={data.cliente} onChange={handleChange} placeholder="Ex: João Silva" className="h-11 bg-background" data-testid="input-cliente"/>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="largura" className="text-foreground/70">Largura (m)</Label>
              <Input id="largura" name="largura" type="number" step="0.01" value={data.largura} onChange={handleChange} placeholder="0.00" className="h-11 bg-background" data-testid="input-largura"/>
            </div>
            <div className="space-y-1">
              <Label htmlFor="altura" className="text-foreground/70">Altura (m)</Label>
              <Input id="altura" name="altura" type="number" step="0.01" value={data.altura} onChange={handleChange} placeholder="0.00" className="h-11 bg-background" data-testid="input-altura"/>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="quantidade" className="text-foreground/70">Quantidade</Label>
              <Input id="quantidade" name="quantidade" type="number" value={data.quantidade} onChange={handleChange} className="h-11 bg-background" data-testid="input-quantidade"/>
            </div>
            <div className="space-y-1">
              <Label htmlFor="precoM2" className="text-foreground/70">Preço M² (R$)</Label>
              <Input id="precoM2" name="precoM2" type="number" step="0.01" value={data.precoM2} onChange={handleChange} placeholder="0.00" className="h-11 bg-background" data-testid="input-preco-m2"/>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="ferragens" className="text-foreground/70">Ferragens (R$)</Label>
              <Input id="ferragens" name="ferragens" type="number" step="0.01" value={data.ferragens} onChange={handleChange} placeholder="0.00" className="h-11 bg-background" data-testid="input-ferragens"/>
            </div>
            <div className="space-y-1">
              <Label htmlFor="margemLucro" className="text-foreground/70">Lucro (%)</Label>
              <Input id="margemLucro" name="margemLucro" type="number" value={data.margemLucro} onChange={handleChange} className="h-11 bg-background text-secondary font-bold" data-testid="input-margem"/>
            </div>
          </div>
        </CardContent>
        <CardFooter className="gap-2 pt-2 pb-6 px-6">
          <Button variant="outline" className="flex-1 h-12" onClick={limpar} data-testid="button-limpar">
            Limpar
          </Button>
          <Button className="flex-[2] h-12 bg-primary text-primary-foreground font-bold hover:bg-primary/90 shadow-sm" onClick={calcular} data-testid="button-calcular">
            CALCULAR
          </Button>
        </CardFooter>
      </Card>

      {resultado && (
        <Card className="border shadow-md bg-card animate-in fade-in slide-in-from-bottom-2">
          <CardContent className="pt-6 space-y-4">
            <div className="flex justify-between items-end">
              <div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-bold">Total a Cobrar</p>
                <p className="text-3xl font-black text-foreground" data-testid="text-preco-venda">R$ {resultado.precoVenda.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground uppercase font-bold">Lucro</p>
                <p className="text-lg font-bold text-secondary">R$ {resultado.lucro.toFixed(2)}</p>
              </div>
            </div>
            
            <Button 
              onClick={exportarPDF} 
              className="w-full h-12 bg-secondary text-secondary-foreground font-bold hover:bg-secondary/90 shadow-sm"
              data-testid="button-pdf"
            >
              <FileDown className="w-5 h-5 mr-2" /> PDF
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}