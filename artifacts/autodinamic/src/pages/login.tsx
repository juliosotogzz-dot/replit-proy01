import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useLogin } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Wrench } from "lucide-react";

const formSchema = z.object({
  employeeNumber: z.string().min(1, "El número de empleado es requerido"),
});

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      employeeNumber: "",
    },
  });

  const loginMutation = useLogin({
    mutation: {
      onSuccess: () => {
        setLocation("/dashboard");
      },
      onError: (error) => {
        toast({
          variant: "destructive",
          title: "Error al iniciar sesión",
          description: error.data?.error || "Número de empleado inválido",
        });
      },
    }
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    loginMutation.mutate({ data: values });
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 p-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?auto=format&fit=crop&q=80')] bg-cover bg-center opacity-10"></div>
      
      <Card className="w-full max-w-md border-zinc-800 bg-zinc-900/90 backdrop-blur-sm z-10">
        <CardHeader className="space-y-3 pb-6">
          <div className="flex items-center justify-center w-16 h-16 rounded-xl bg-primary/10 mx-auto mb-4">
            <Wrench className="h-8 w-8 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold text-center text-zinc-50">AutoDinamic</CardTitle>
          <CardDescription className="text-center text-zinc-400">
            Sistema Profesional de Gestión de Taller
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="employeeNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-zinc-300">Número de Empleado</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Ej. EMP-001" 
                        {...field} 
                        className="bg-zinc-800/50 border-zinc-700 text-zinc-100 placeholder:text-zinc-600 focus-visible:ring-primary"
                        data-testid="input-employee-number"
                      />
                    </FormControl>
                    <FormMessage className="text-destructive" />
                  </FormItem>
                )}
              />
              <Button 
                type="submit" 
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold"
                disabled={loginMutation.isPending}
                data-testid="button-login"
              >
                {loginMutation.isPending ? "Iniciando sesión..." : "Ingresar al Sistema"}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
