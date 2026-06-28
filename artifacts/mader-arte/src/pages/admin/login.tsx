import { useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [forgotOpen, setForgotOpen] = useState(false);
  const { login, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await login({ email, password });
      setLocation("/admin");
    } catch (err) {
      setError("Credenciales incorrectas");
    }
  };

  const handleForgotPassword = () => {
    setForgotOpen(true);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative">
      {/* Decorative Background */}
      <div className="absolute inset-0 bg-[#2A2A2A] z-0" />
      
      <Card className="w-full max-w-md relative z-10 rounded-none border-border shadow-2xl bg-card">
        <CardHeader className="space-y-2 text-center pb-8 pt-10">
          <CardTitle className="text-3xl font-bold tracking-tight">Mader_Arte.dc</CardTitle>
          <CardDescription className="text-primary font-semibold tracking-wider text-xs uppercase">
            Carpintería a Medida
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-destructive/10 text-destructive text-sm p-3 border border-destructive/20 text-center">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                required
                className="h-12 rounded-none bg-muted/50 focus-visible:border-primary border-border"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Contraseña</Label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs text-primary hover:text-primary/80 transition-colors"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <Input
                id="password"
                type="password"
                required
                className="h-12 rounded-none bg-muted/50 focus-visible:border-primary border-border"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 rounded-none bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
            >
              {isLoading ? "Ingresando..." : "Ingresar"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent className="sm:max-w-md rounded-none border-border">
          <DialogHeader>
            <DialogTitle>Recuperar Contraseña</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              Para recuperar tu contraseña, contactá al equipo técnico enviando un email a:
            </p>
            <a
              href="mailto:MaderArteAD2026@gmail.com?subject=Solicitud%20de%20recuperación%20de%20contraseña%20-%20Panel%20Admin"
              className="block text-primary font-semibold hover:text-primary/80 transition-colors break-all"
            >
              MaderArteAD2026@gmail.com
            </a>
            <p className="text-xs text-muted-foreground">
              Incluí tu email de administrador en la solicitud. Te enviarán una nueva contraseña a la brevedad.
            </p>
            <Button
              variant="outline"
              className="rounded-none w-full"
              onClick={() => setForgotOpen(false)}
            >
              Cerrar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
