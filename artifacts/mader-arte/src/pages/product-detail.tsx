import { useState, useRef } from "react";
import { Link } from "wouter";
import { useGetProduct, useCreateOrder, getGetProductQueryKey, useGetSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Check, Upload, MessageCircle, Copy } from "lucide-react";

interface Props { id: number; }

function PaymentInfoBox({ settings, method }: { settings: { bankName?: string | null; bankOwner?: string | null; bankAlias?: string | null; bankCvu?: string | null; bankCbu?: string | null; bankObservations?: string | null; cashPaymentText?: string | null }; method: string }) {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(label);
      setTimeout(() => setCopied(null), 1500);
    });
  };

  if (method === "transferencia" && (settings?.bankAlias || settings?.bankCvu || settings?.bankName)) {
    return (
      <div className="border border-primary/30 bg-primary/5 p-4 space-y-2 text-sm">
        <p className="font-semibold text-primary">Datos para la transferencia</p>
        {settings.bankName && <p><span className="text-muted-foreground">Banco:</span> {settings.bankName}</p>}
        {settings.bankOwner && <p><span className="text-muted-foreground">Titular:</span> {settings.bankOwner}</p>}
        {settings.bankAlias && (
          <div className="flex items-center gap-2">
            <p><span className="text-muted-foreground">Alias:</span> <strong>{settings.bankAlias}</strong></p>
            <button onClick={() => copy(settings.bankAlias ?? "", "alias")} className="text-primary hover:text-primary/70">
              {copied === "alias" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}
        {settings.bankCvu && (
          <div className="flex items-center gap-2">
            <p><span className="text-muted-foreground">CVU:</span> <span className="font-mono text-xs">{settings.bankCvu}</span></p>
            <button onClick={() => copy(settings.bankCvu ?? "", "cvu")} className="text-primary hover:text-primary/70">
              {copied === "cvu" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}
        {settings.bankCbu && (
          <div className="flex items-center gap-2">
            <p><span className="text-muted-foreground">CBU:</span> <span className="font-mono text-xs">{settings.bankCbu}</span></p>
            <button onClick={() => copy(settings.bankCbu ?? "", "cbu")} className="text-primary hover:text-primary/70">
              {copied === "cbu" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        )}
        {settings.bankObservations && (
          <p className="text-muted-foreground text-xs border-t border-primary/20 pt-2 mt-2">{settings.bankObservations}</p>
        )}
      </div>
    );
  }

  if (method === "efectivo") {
    return (
      <div className="border border-border bg-muted/30 p-4 text-sm">
        <p className="font-semibold mb-1">Pago en Efectivo</p>
        <p className="text-muted-foreground">{settings?.cashPaymentText ?? "Coordinamos el pago en efectivo al momento de la entrega."}</p>
      </div>
    );
  }

  return null;
}

export default function ProductDetail({ id }: Props) {
  const { data: product, isLoading } = useGetProduct(id, { query: { queryKey: getGetProductQueryKey(id) } });
  const { data: settings } = useGetSettings({ query: { queryKey: getGetSettingsQueryKey() } });
  const [orderOpen, setOrderOpen] = useState(false);
  const [step, setStep] = useState<"form" | "payment" | "success">("form");
  const [orderId, setOrderId] = useState<number | null>(null);
  const [orderNumber, setOrderNumber] = useState<string | null>(null);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const [form, setForm] = useState({
    clientName: "", clientEmail: "", clientPhone: "", city: "", quantity: 1, paymentMethod: "transferencia", notes: "",
  });

  const createOrder = useCreateOrder({
    mutation: {
      onSuccess: (data) => {
        setOrderId(data.id);
        setOrderNumber(data.orderNumber ?? null);
        if (form.paymentMethod === "transferencia") {
          setStep("payment");
        } else {
          setStep("success");
        }
      },
      onError: () => toast({ title: "Error", description: "No se pudo enviar el pedido.", variant: "destructive" }),
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    createOrder.mutate({
      data: {
        productId: product.id,
        productName: product.name,
        clientName: form.clientName,
        clientEmail: form.clientEmail,
        clientPhone: form.clientPhone || null,
        city: form.city || null,
        quantity: product.isUnique ? 1 : form.quantity,
        totalPrice: product.price ? String(Number(product.price) * form.quantity) : null,
        paymentMethod: form.paymentMethod,
        notes: form.notes || null,
      },
    });
  };

  const handleReceiptUpload = async () => {
    if (!receiptFile || !orderId) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", receiptFile);
      const res = await fetch(`/api/orders/${orderId}/receipt`, { method: "POST", body: fd });
      if (!res.ok) throw new Error("Upload failed");
      setStep("success");
    } catch {
      toast({ title: "Error al subir el comprobante", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const openWhatsApp = () => {
    const msg = encodeURIComponent(`Hola, me interesa este producto:\n${product?.name}\n\n¿Podrían darme más información?`);
    const wa = settings?.whatsapp?.replace(/[^0-9]/g, "") ?? "5492622551234";
    window.open(`https://wa.me/${wa}?text=${msg}`, "_blank");
  };

  const handleClose = () => {
    setOrderOpen(false);
    setTimeout(() => { setStep("form"); setReceiptFile(null); setOrderId(null); setOrderNumber(null); }, 300);
  };

  const isAvailable = product && !product.isSold && product.stock > 0 && product.status === "active";

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center text-center px-4">
        <h2 className="text-2xl font-bold mb-4">Producto no encontrado</h2>
        <Link href="/productos"><Button className="rounded-none bg-primary text-white">Ver catálogo</Button></Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-12">
        <Link href="/productos">
          <button className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm mb-8">
            <ArrowLeft className="w-4 h-4" /> Volver al catálogo
          </button>
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Image */}
          <div className="aspect-[4/3] bg-muted overflow-hidden">
            {product.imageUrl ? (
              <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-stone-200 to-stone-300 flex items-center justify-center">
                <div className="text-stone-400 text-center">
                  <div className="w-16 h-16 bg-stone-300 rotate-45 mx-auto mb-3" />
                  <span className="text-sm uppercase tracking-wider">Mader_Arte.dc</span>
                </div>
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <div className="flex flex-wrap gap-2 mb-4">
              {product.isUnique && !product.isSold && <Badge className="rounded-none bg-primary text-white tracking-widest uppercase text-[10px]">Producto Único</Badge>}
              {product.isSold && <Badge className="rounded-none bg-foreground text-background tracking-widest uppercase text-[10px]">Vendido</Badge>}
              {!product.isSold && product.stock <= 0 && <Badge className="rounded-none bg-muted-foreground text-background tracking-widest uppercase text-[10px]">Agotado</Badge>}
            </div>

            <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-6">{product.name}</h1>
            <p className="text-muted-foreground leading-relaxed mb-8">{product.description}</p>

            <div className="border-t border-border pt-6 mb-8">
              <div className="text-2xl font-bold">
                {product.price ? `$${Number(product.price).toLocaleString("es-AR")}` :
                  <span className="text-lg text-muted-foreground font-normal italic">Precio a consultar</span>}
              </div>
              {!product.isUnique && product.stock > 0 && (
                <p className="text-sm text-muted-foreground mt-1">{product.stock} unidades disponibles</p>
              )}
            </div>

            <div className="space-y-3">
              {isAvailable ? (
                <Button onClick={() => setOrderOpen(true)}
                  className="w-full h-12 rounded-none bg-primary hover:bg-primary/90 text-white font-semibold text-base">
                  Realizar Pedido
                </Button>
              ) : (
                <div className="w-full h-12 flex items-center justify-center bg-muted text-muted-foreground text-sm font-medium">
                  {product.isSold ? "Este producto ya fue vendido" : "Sin stock disponible"}
                </div>
              )}
              <Button onClick={openWhatsApp} variant="outline"
                className="w-full h-12 rounded-none border-border hover:border-green-500 hover:text-green-600 gap-2">
                <MessageCircle className="w-4 h-4" /> Consultar por WhatsApp
              </Button>
              <Link href="/presupuesto">
                <Button variant="ghost" className="w-full h-10 rounded-none text-sm text-muted-foreground hover:text-foreground">
                  Solicitar Presupuesto Personalizado
                </Button>
              </Link>
            </div>

            <div className="mt-8 pt-6 border-t border-border space-y-2 text-sm text-muted-foreground">
              <p className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /> Fabricado en Mendoza, Argentina</p>
              <p className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /> Garantía de calidad artesanal</p>
              <p className="flex items-center gap-2"><Check className="w-4 h-4 text-primary" /> Entrega coordinada con el cliente</p>
            </div>
          </div>
        </div>
      </div>

      {/* Order Dialog */}
      <Dialog open={orderOpen} onOpenChange={open => { if (!open) handleClose(); }}>
        <DialogContent className="sm:max-w-lg rounded-none border-border max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {step === "form" && `Pedido — ${product.name}`}
              {step === "payment" && "Datos de Pago"}
              {step === "success" && "¡Pedido confirmado!"}
            </DialogTitle>
          </DialogHeader>

          {step === "form" && (
            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Nombre *</Label><Input required className="rounded-none mt-1" value={form.clientName} onChange={e => setForm(f => ({ ...f, clientName: e.target.value }))} /></div>
                <div><Label>Email *</Label><Input required type="email" className="rounded-none mt-1" value={form.clientEmail} onChange={e => setForm(f => ({ ...f, clientEmail: e.target.value }))} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label>Teléfono</Label><Input className="rounded-none mt-1" value={form.clientPhone} onChange={e => setForm(f => ({ ...f, clientPhone: e.target.value }))} /></div>
                <div><Label>Ciudad</Label><Input className="rounded-none mt-1" value={form.city} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} /></div>
              </div>
              {!product.isUnique && (
                <div>
                  <Label>Cantidad</Label>
                  <Input type="number" min={1} max={product.stock} className="rounded-none mt-1 w-24"
                    value={form.quantity} onChange={e => setForm(f => ({ ...f, quantity: Number(e.target.value) }))} />
                </div>
              )}
              <div>
                <Label>Método de pago</Label>
                <Select value={form.paymentMethod} onValueChange={v => setForm(f => ({ ...f, paymentMethod: v }))}>
                  <SelectTrigger className="rounded-none mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent className="rounded-none">
                    <SelectItem value="transferencia">Transferencia bancaria</SelectItem>
                    <SelectItem value="efectivo">Efectivo</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Show payment info preview */}
              {settings && <PaymentInfoBox settings={settings} method={form.paymentMethod} />}

              <div>
                <Label>Notas adicionales</Label>
                <Textarea className="rounded-none mt-1 min-h-[70px]" value={form.notes}
                  onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Medidas, colores, consultas..." />
              </div>
              <div className="flex gap-2 pt-1">
                <Button type="button" variant="outline" className="rounded-none flex-1" onClick={handleClose}>Cancelar</Button>
                <Button type="submit" className="rounded-none flex-1 bg-primary hover:bg-primary/90 text-white" disabled={createOrder.isPending}>
                  {createOrder.isPending ? "Enviando..." : "Confirmar Pedido"}
                </Button>
              </div>
            </form>
          )}

          {step === "payment" && (
            <div className="space-y-5 pt-2">
              <div className="bg-muted/30 p-3 border border-border text-sm">
                <p className="font-semibold">Pedido {orderNumber ?? `#${orderId}`} registrado ✓</p>
                <p className="text-muted-foreground">Realizá la transferencia y adjuntá el comprobante.</p>
              </div>

              {settings && <PaymentInfoBox settings={settings} method="transferencia" />}

              <div className="border-2 border-dashed border-border p-6 text-center">
                <input ref={fileInputRef} type="file" accept=".jpg,.jpeg,.png,.pdf,.webp" className="hidden"
                  onChange={e => setReceiptFile(e.target.files?.[0] ?? null)} />
                {receiptFile ? (
                  <div>
                    <Check className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <p className="text-sm font-medium">{receiptFile.name}</p>
                    <button onClick={() => setReceiptFile(null)} className="text-xs text-muted-foreground underline mt-1">Cambiar archivo</button>
                  </div>
                ) : (
                  <div>
                    <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground mb-2">Adjuntá el comprobante de transferencia</p>
                    <Button size="sm" variant="outline" className="rounded-none" onClick={() => fileInputRef.current?.click()}>
                      Seleccionar archivo
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2">JPG, PNG, PDF — hasta 10MB</p>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <Button variant="outline" className="rounded-none flex-1" onClick={() => setStep("success")}>Omitir por ahora</Button>
                <Button className="rounded-none flex-1 bg-primary hover:bg-primary/90 text-white gap-2"
                  onClick={handleReceiptUpload} disabled={!receiptFile || uploading}>
                  {uploading ? "Subiendo..." : <><Upload className="w-4 h-4" />Enviar Comprobante</>}
                </Button>
              </div>
            </div>
          )}

          {step === "success" && (
            <div className="py-6 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Check className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-1">¡Pedido enviado!</h3>
              {orderNumber && <p className="text-sm text-muted-foreground font-mono">{orderNumber}</p>}
              <p className="text-sm text-muted-foreground mt-2 mb-6">Nos contactaremos a la brevedad para coordinar los detalles.</p>
              <Button onClick={openWhatsApp} variant="outline" className="rounded-none mb-3 gap-2 w-full">
                <MessageCircle className="w-4 h-4" /> Confirmar por WhatsApp
              </Button>
              <Button onClick={handleClose} className="rounded-none bg-primary text-white hover:bg-primary/90 w-full">Cerrar</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
