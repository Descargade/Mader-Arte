import { useState, useMemo } from "react";
import { Link } from "wouter";
import { useListProducts, useListCategories, getListProductsQueryKey, getListCategoriesQueryKey, useGetSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Search, MessageCircle } from "lucide-react";

function ProductCard({ product, whatsapp }: { product: { id: number; name: string; description?: string; price?: string | null; imageUrl?: string | null; isUnique: boolean; isSold: boolean; stock: number; status: string; featured: boolean; categoryId?: number | null }; whatsapp?: string }) {
  const isAvailable = !product.isSold && product.stock > 0 && product.status === "active";

  const openWhatsApp = (e: React.MouseEvent) => {
    e.preventDefault();
    const msg = encodeURIComponent(`Hola, me interesa este producto:\n${product.name}\n\n¿Podrían darme más información?`);
    const wa = whatsapp?.replace(/[^0-9]/g, "") ?? "5492622551234";
    window.open(`https://wa.me/${wa}?text=${msg}`, "_blank");
  };

  return (
    <div className="group bg-card border border-border overflow-hidden flex flex-col transition-shadow hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-stone-200 to-stone-300 flex items-center justify-center">
            <div className="text-stone-400 text-center">
              <div className="w-12 h-12 bg-stone-300 rotate-45 mx-auto mb-2" />
              <span className="text-xs uppercase tracking-wider">Mader_Arte.dc</span>
            </div>
          </div>
        )}
        <div className="absolute top-3 left-3 flex flex-col gap-1">
          {product.isUnique && !product.isSold && <Badge className="rounded-none bg-primary text-white text-[10px] tracking-widest uppercase px-2">Único</Badge>}
          {product.isSold && <Badge className="rounded-none bg-foreground text-background text-[10px] tracking-widest uppercase px-2">Vendido</Badge>}
          {!product.isSold && product.stock <= 0 && <Badge className="rounded-none bg-muted-foreground text-background text-[10px] tracking-widest uppercase px-2">Agotado</Badge>}
          {product.featured && isAvailable && <Badge variant="outline" className="rounded-none bg-white/90 text-foreground text-[10px] tracking-widest uppercase px-2 border-0">Destacado</Badge>}
        </div>

        {/* WhatsApp hover button */}
        <button onClick={openWhatsApp}
          className="absolute bottom-3 right-3 bg-green-500 text-white rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg hover:bg-green-600">
          <MessageCircle className="w-4 h-4" />
        </button>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-semibold text-base mb-2 leading-snug">{product.name}</h3>
        <p className="text-muted-foreground text-sm flex-1 line-clamp-2 mb-4">{product.description}</p>
        <div className="flex items-center justify-between mt-auto">
          <span className="text-sm font-medium">
            {product.price
              ? <span className="text-foreground">${Number(product.price).toLocaleString("es-AR")}</span>
              : <span className="text-muted-foreground italic">Consultar precio</span>}
          </span>
          <Link href={`/productos/${product.id}`}>
            <Button size="sm" variant={isAvailable ? "default" : "outline"}
              className={cn("rounded-none text-xs h-8", isAvailable && "bg-primary hover:bg-primary/90 text-white")}
              disabled={!isAvailable}>
              {isAvailable ? "Ver detalle" : product.isSold ? "Vendido" : "Agotado"}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function Products() {
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const { data: categories } = useListCategories({ query: { queryKey: getListCategoriesQueryKey() } });
  const { data: products, isLoading } = useListProducts(
    { status: "active" },
    { query: { queryKey: getListProductsQueryKey({ status: "active" }) } }
  );
  const { data: settings } = useGetSettings({ query: { queryKey: getGetSettingsQueryKey() } });

  const filtered = useMemo(() => {
    let list = products ?? [];
    if (selectedCategory !== null) list = list.filter(p => p.categoryId === selectedCategory);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || (p.description ?? "").toLowerCase().includes(q));
    }
    return list;
  }, [products, selectedCategory, search]);

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-secondary py-20 text-center">
        <div className="container mx-auto px-4 max-w-4xl">
          <div className="inline-flex items-center justify-center gap-2 text-primary font-semibold tracking-wider text-sm uppercase mb-4">
            <div className="w-8 h-[2px] bg-primary" />Catálogo<div className="w-8 h-[2px] bg-primary" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-6">
            Nuestro <span className="italic font-serif text-primary">Catálogo</span>
          </h1>
          <p className="text-lg text-white/70">
            Piezas diseñadas y fabricadas a medida. Cada producto refleja nuestra dedicación al detalle y calidad artesanal.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        {/* Search + filters */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center mb-10">
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar productos..."
              className="pl-9 rounded-none border-border h-10"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-12 justify-center">
          <button onClick={() => setSelectedCategory(null)}
            className={cn("px-5 py-2 text-sm font-medium transition-colors border",
              selectedCategory === null ? "bg-primary text-white border-primary" : "bg-transparent text-muted-foreground border-border hover:border-foreground hover:text-foreground")}>
            Todos
          </button>
          {categories?.map(cat => (
            <button key={cat.id} onClick={() => setSelectedCategory(cat.id)}
              className={cn("px-5 py-2 text-sm font-medium transition-colors border",
                selectedCategory === cat.id ? "bg-primary text-white border-primary" : "bg-transparent text-muted-foreground border-border hover:border-foreground hover:text-foreground")}>
              {cat.name}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[4/3] bg-muted" />
                <div className="p-5 space-y-3">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-full" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-24 text-muted-foreground">
            <div className="w-16 h-16 bg-muted rotate-45 mx-auto mb-6" />
            <p className="text-lg">{search ? `Sin resultados para "${search}"` : "No hay productos disponibles en esta categoría."}</p>
            <button onClick={() => { setSelectedCategory(null); setSearch(""); }} className="mt-4 text-primary underline text-sm">
              Ver todos los productos
            </button>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-6 text-center">{filtered.length} producto{filtered.length !== 1 ? "s" : ""}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map(product => (
                <ProductCard key={product.id} product={product} whatsapp={settings?.whatsapp} />
              ))}
            </div>
          </>
        )}

        <div className="mt-20 bg-secondary p-12 text-center">
          <h3 className="text-2xl font-bold text-white mb-4">¿No encontrás lo que buscás?</h3>
          <p className="text-white/70 mb-8 max-w-lg mx-auto">Todos nuestros productos son fabricados a medida. Contanos tu idea y lo hacemos realidad.</p>
          <Link href="/presupuesto">
            <Button className="bg-primary hover:bg-primary/90 text-white rounded-none px-8 h-12 font-semibold">
              Pedí tu Presupuesto
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
