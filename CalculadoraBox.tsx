import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FileDown, Calculator, Save, RefreshCcw } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { gerarPDFBox } from "@/lib/pdf";

export function CalculadoraBox() {
  const { toast } = useToast();
  const [data, setData] = useState({
    cliente: "",
    largura: "",
    altura: "1.90", // Padrão de box
    modelo: "Frontal",
    corVidro: "Incolor 8mm",
    corFerragem: "Natural Fosco",
    precoM2: "",
    kitBox: "",
    siliconeEOutros: "30",
    margemLucro: "60"
  });

  const [resultado, setResultado] = useState<any>(null);

  useEffect(() => {
    const saved = localStorage.getItem("vidrocalc-box");
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {}
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };
  
  const handleSelect = (name: string, value: string) => {
    setData({ ...data, [name]: value });
  };

  const calcular = () => {
    const l = parseFloat(data.largura.replace(',', '.'));
    const a = parseFloat(data.altura.replace(',', '.'));
    const preco = parseFloat(data.precoM2.replace(',', '.'));
    const kit = parseFloat(data.kitBox.replace(',', '.'));
    const outros = parseFloat(data.siliconeEOutros.replace(',', '.'));
    const margem = parseFloat(data.margemLucro.replace(',', '.'));

    if (isNaN(l) || isNaN(a) || isNaN(preco) || isNaN(kit)) {
      toast({
        title: "Erro de preenchimento",
        description: "Preencha largura, preço do vidro e valor do kit.",
        variant: "destructive"
      });
      return;
    }

    // Calcula área (L x A) e adiciona folga típica de 50mm na largura para transpasse, se for Frontal
    let larguraReal = l;
    if (data.modelo === "Frontal" || data.modelo === "Canto") {
      larguraReal += 0.05; // 5cm de transpasse (estimativa simplificada)
    }
    
    const areaTotal = larguraReal * a;
    
    const custoVidro = areaTotal * preco;
    const custoTotal = custoVidro + kit + outros;
    const precoVenda = custoTotal * (1 + (margem / 100));
    const lucro = precoVenda - custoTotal;

    const res = {
      areaTotal,
      custoVidro,
      custoTotal,
      precoVenda,
      lucro
    };

    setResultado(res);
    localStorage.setItem("vidrocalc-box", JSON.stringify(data));
    
    toast({
      title: "Cálculo realizado com sucesso!",
      description: "Resultados do Box atualizados."
    });
  };

  const limpar = () => {
    setData({
      cliente: "",
      largura: "",
      altura: "1.90",
      modelo: "Frontal",
      corVidro: "Incolor 8mm",
      corFerragem: "Natural Fosco",
      precoM2: "",
      kitBox: "",
      siliconeEOutros: "30",
      margemLucro: "60"
    });
    setResultado(null);
  };

  const exportarPDF = () => {
    if (!resultado) {
      calcular();
    }
    setTimeout(() => {
      gerarPDFBox(data, resultado || ({} as any));
      toast({
        title: "PDF Gerado",
        description: "O orçamento do Box foi baixado."
      });
    }, 100);
  };

  return (
    <div className="space-y-4">
      <Card className="border shadow-md bg-card">
        <CardContent className="space-y-4 pt-6">
          <div className="space-y-1">
            <Label htmlFor="clienteBox" className="text-foreground/70">Cliente / Obra</Label>
            <Input id="clienteBox" name="cliente" value={data.cliente} onChange={handleChange} placeholder="Ex: Maria Santos" className="h-11 bg-background" data-testid="input-box-cliente"/>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="larguraBox" className="text-foreground/70">Largura (m)</Label>
              <Input id="larguraBox" name="largura" type="number" step="0.01" value={data.largura} onChange={handleChange} placeholder="0.00" className="h-11 bg-background" data-testid="input-box-largura"/>
            </div>
            <div className="space-y-1">
              <Label htmlFor="alturaBox" className="text-foreground/70">Altura (m)</Label>
              <Input id="alturaBox" name="altura" type="number" step="0.01" value={data.altura} onChange={handleChange} placeholder="1.90" className="h-11 bg-background" data-testid="input-box-altura"/>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-foreground/70">Cor do Vidro</Label>
              <Input name="corVidro" value={data.corVidro} onChange={handleChange} className="h-11 bg-background" />
            </div>
            <div className="space-y-1">
              <Label className="text-foreground/70">Cor do Kit</Label>
              <Select value={data.corFerragem} onValueChange={(v) => handleSelect("corFerragem", v)}>
                <SelectTrigger className="h-11 bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Natural Fosco">Fosco</SelectItem>
                  <SelectItem value="Branco">Branco</SelectItem>
                  <SelectItem value="Preto">Preto</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="precoM2Box" className="text-foreground/70">Preço M²</Label>
              <Input id="precoM2Box" name="precoM2" type="number" step="0.01" value={data.precoM2} onChange={handleChange} className="h-11 bg-background" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="kitBox" className="text-foreground/70">Valor Kit</Label>
              <Input id="kitBox" name="kitBox" type="number" step="0.01" value={data.kitBox} onChange={handleChange} className="h-11 bg-background" />
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
             <div className="space-y-1">
              <Label htmlFor="margemLucroBox" className="text-foreground/70">Lucro (%)</Label>
              <Input id="margemLucroBox" name="margemLucro" type="number" value={data.margemLucro} onChange={handleChange} className="h-11 bg-background text-secondary font-bold" />
            </div>
            <div className="space-y-1">
              <Label className="text-foreground/70">Modelo</Label>
              <Select value={data.modelo} onValueChange={(v) => handleSelect("modelo", v)}>
                <SelectTrigger className="h-11 bg-background">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Frontal">Frontal</SelectItem>
                  <SelectItem value="Canto">Canto</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
        <CardFooter className="gap-2 pt-2 pb-6 px-6">
          <Button variant="outline" className="flex-1 h-12" onClick={limpar} data-testid="button-box-limpar">
            Limpar
          </Button>
          <Button className="flex-[2] h-12 bg-primary text-primary-foreground font-bold hover:bg-primary/90 shadow-sm" onClick={calcular} data-testid="button-box-calcular">
            CALCULAR
          </Button>
        </CardFooter>
      </Card>

      {resultado && (
        <Card className="border shadow-md bg-card animate-in fade-in slide-in-from-bottom-2">
          <CardContent className="pt-6 space-y-4">
            <div className="flex justify-between items-end">
              <div>
                <p className="text-xs text-muted-foreground uppercase font-bold">Total a Cobrar</p>
                <p className="text-3xl font-black text-foreground" data-testid="text-box-preco-venda">R$ {resultado.precoVenda.toFixed(2)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground uppercase font-bold">Lucro</p>
                <p className="text-lg font-bold text-secondary">R$ {resultado.lucro.toFixed(2)}</p>
              </div>
            </div>
            
            <Button 
              onClick={exportarPDF} 
              className="w-full h-12 bg-secondary text-secondary-foreground font-bold hover:bg-secondary/90 shadow-sm"
              data-testid="button-box-pdf"
            >
              <FileDown className="w-5 h-5 mr-2" /> PDF
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}