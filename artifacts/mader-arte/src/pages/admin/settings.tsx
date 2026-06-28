import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/admin-layout";
import { useGetSettings, useUpdateSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Pencil, Check } from "lucide-react";

function Section({
  title, description, children, onSave, isSaving,
}: {
  title: string; description?: string;
  children: (editing: boolean) => React.ReactNode;
  onSave: () => void; isSaving?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  return (
    <div className="border border-border bg-card p-4 sm:p-6">
      <div className="flex items-start justify-between mb-5">
        <div>
          <h3 className="font-semibold text-base">{title}</h3>
          {description && <p className="text-sm text-muted-foreground mt-0.5">{description}</p>}
        </div>
        {!editing ? (
          <Button size="sm" variant="outline" className="rounded-none h-8 gap-1.5" onClick={() => setEditing(true)}>
            <Pencil className="w-3.5 h-3.5" /> Editar
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="rounded-none h-8" onClick={() => setEditing(false)}>Cancelar</Button>
            <Button size="sm" className="rounded-none h-8 bg-primary text-white hover:bg-primary/90 gap-1.5"
              onClick={() => { onSave(); setEditing(false); }} disabled={isSaving}>
              <Check className="w-3.5 h-3.5" /> Guardar
            </Button>
          </div>
        )}
      </div>
      {children(editing)}
    </div>
  );
}

function Field({ label, value, onChange, disabled, type = "text", placeholder }: { label: string; value: string; onChange: (v: string) => void; disabled: boolean; type?: string; placeholder?: string }) {
  return (
    <div>
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Input type={type} value={value ?? ""} onChange={e => onChange(e.target.value)} disabled={disabled} placeholder={placeholder}
        className="mt-1 rounded-none disabled:opacity-60 disabled:cursor-default disabled:bg-muted/30" />
    </div>
  );
}

function TextareaField({ label, value, onChange, disabled, placeholder }: { label: string; value: string; onChange: (v: string) => void; disabled: boolean; placeholder?: string }) {
  return (
    <div>
      <Label className="text-xs text-muted-foreground">{label}</Label>
      <Textarea value={value ?? ""} onChange={e => onChange(e.target.value)} disabled={disabled} placeholder={placeholder}
        className="mt-1 rounded-none min-h-[80px] disabled:opacity-60 disabled:cursor-default disabled:bg-muted/30" />
    </div>
  );
}

export default function AdminSettings() {
  const { data: settings } = useGetSettings({ query: { queryKey: getGetSettingsQueryKey() } });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const [contact, setContact] = useState({ phone: "", whatsapp: "", instagram: "", email: "", address: "", businessHours: "" });
  const [hero, setHero] = useState({ heroTitle: "", heroSubtitle: "" });
  const [footer, setFooter] = useState({ footerText: "" });
  const [bankTransfer, setBankTransfer] = useState({ bankName: "", bankOwner: "", bankAlias: "", bankCvu: "", bankCbu: "", bankObservations: "" });
  const [cash, setCash] = useState({ cashPaymentText: "" });

  useEffect(() => {
    if (settings) {
      setContact({ phone: settings.phone, whatsapp: settings.whatsapp, instagram: settings.instagram, email: settings.email ?? "", address: settings.address, businessHours: settings.businessHours ?? "" });
      setHero({ heroTitle: settings.heroTitle, heroSubtitle: settings.heroSubtitle });
      setFooter({ footerText: settings.footerText ?? "" });
      setBankTransfer({ bankName: settings.bankName ?? "", bankOwner: settings.bankOwner ?? "", bankAlias: settings.bankAlias ?? "", bankCvu: settings.bankCvu ?? "", bankCbu: settings.bankCbu ?? "", bankObservations: settings.bankObservations ?? "" });
      setCash({ cashPaymentText: settings.cashPaymentText ?? "" });
    }
  }, [settings]);

  const updateMutation = useUpdateSettings({
    mutation: {
      onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() }); toast({ title: "Configuración guardada" }); },
      onError: () => toast({ title: "Error al guardar", variant: "destructive" }),
    },
  });

  const save = (data: Record<string, string>) => updateMutation.mutate({ data });

  return (
    <AdminLayout title="Configuración">
      <div className="space-y-5 max-w-2xl">

        <Section title="Información de Contacto" description="Datos visibles en la web y en comunicaciones"
          onSave={() => save(contact)} isSaving={updateMutation.isPending}>
          {(editing) => (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Teléfono" value={contact.phone} onChange={(v: string) => setContact(c => ({ ...c, phone: v }))} disabled={!editing} />
              <Field label="WhatsApp (ej: +5492622551234)" value={contact.whatsapp} onChange={(v: string) => setContact(c => ({ ...c, whatsapp: v }))} disabled={!editing} />
              <Field label="Instagram" value={contact.instagram} onChange={(v: string) => setContact(c => ({ ...c, instagram: v }))} disabled={!editing} />
              <Field label="Email" value={contact.email} onChange={(v: string) => setContact(c => ({ ...c, email: v }))} disabled={!editing} type="email" />
              <Field label="Dirección / Zona" value={contact.address} onChange={(v: string) => setContact(c => ({ ...c, address: v }))} disabled={!editing} />
              <Field label="Horarios de atención" value={contact.businessHours} onChange={(v: string) => setContact(c => ({ ...c, businessHours: v }))} disabled={!editing} placeholder="Lunes a Viernes 9:00 a 18:00hs" />
            </div>
          )}
        </Section>

        <Section title="Transferencia Bancaria" description="Datos para mostrar a los clientes al realizar un pedido por transferencia"
          onSave={() => save(bankTransfer)} isSaving={updateMutation.isPending}>
          {(editing) => (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field label="Banco" value={bankTransfer.bankName} onChange={(v: string) => setBankTransfer(b => ({ ...b, bankName: v }))} disabled={!editing} placeholder="Ej: Banco Nación" />
              <Field label="Titular de la cuenta" value={bankTransfer.bankOwner} onChange={(v: string) => setBankTransfer(b => ({ ...b, bankOwner: v }))} disabled={!editing} placeholder="Nombre completo" />
              <Field label="Alias" value={bankTransfer.bankAlias} onChange={(v: string) => setBankTransfer(b => ({ ...b, bankAlias: v }))} disabled={!editing} placeholder="maderarte.dc" />
              <Field label="CVU" value={bankTransfer.bankCvu} onChange={(v: string) => setBankTransfer(b => ({ ...b, bankCvu: v }))} disabled={!editing} placeholder="0000...22 dígitos" />
              <div className="sm:col-span-2">
                <Field label="CBU" value={bankTransfer.bankCbu} onChange={(v: string) => setBankTransfer(b => ({ ...b, bankCbu: v }))} disabled={!editing} placeholder="0000...22 dígitos" />
              </div>
              <div className="sm:col-span-2">
                <TextareaField label="Observaciones (opcional)" value={bankTransfer.bankObservations} onChange={(v: string) => setBankTransfer(b => ({ ...b, bankObservations: v }))} disabled={!editing} placeholder="Ej: Incluir número de pedido en el asunto" />
              </div>
            </div>
          )}
        </Section>

        <Section title="Pago en Efectivo" description="Texto informativo para clientes que eligen pago en efectivo"
          onSave={() => save(cash)} isSaving={updateMutation.isPending}>
          {(editing) => (
            <TextareaField label="Texto para el cliente" value={cash.cashPaymentText}
              onChange={(v: string) => setCash({ cashPaymentText: v })} disabled={!editing}
              placeholder="Coordinamos el pago en efectivo al momento de la entrega o retiro." />
          )}
        </Section>

        <Section title="Texto del Hero" description="Título y subtítulo de la sección principal de la home"
          onSave={() => save(hero)} isSaving={updateMutation.isPending}>
          {(editing) => (
            <div className="space-y-4">
              <Field label="Título" value={hero.heroTitle} onChange={(v: string) => setHero(h => ({ ...h, heroTitle: v }))} disabled={!editing} />
              <TextareaField label="Subtítulo" value={hero.heroSubtitle} onChange={(v: string) => setHero(h => ({ ...h, heroSubtitle: v }))} disabled={!editing} />
            </div>
          )}
        </Section>

        <Section title="Pie de Página" onSave={() => save(footer)} isSaving={updateMutation.isPending}>
          {(editing) => (
            <Field label="Texto del footer" value={footer.footerText} onChange={(v: string) => setFooter({ footerText: v })} disabled={!editing} />
          )}
        </Section>

      </div>
    </AdminLayout>
  );
}
