import { useState, ChangeEvent, FormEvent, useRef, useEffect } from "react";
import { supabase } from "../lib/supabase";
import { CheckCircle2 } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { useCart } from "../lib/CartContext";
import Header from "../components/Header";
import Footer from "../components/Footer";

export default function CheckoutPage() {
  const { items, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (items.length === 0) {
      navigate('/catalogue');
    }
  }, [items, navigate]);

  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    city: "",
    address: ""
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useGSAP(() => {
    if (items.length > 0) {
      gsap.fromTo(".checkout-col", 
        { opacity: 0, y: 40 },
        { 
          opacity: 1, 
          y: 0, 
          duration: 0.8, 
          stagger: 0.2, 
          ease: "power3.out",
        }
      );

      gsap.fromTo(".checkout-img",
        { opacity: 0 },
        { 
          opacity: 1, 
          duration: 1,
          delay: 0.4
        }
      );
    }
  }, { scope: container, dependencies: [items.length] });

  const handleFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    gsap.to(e.target.nextElementSibling, { width: "100%", backgroundColor: "#3b82f6", duration: 0.3 });
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    gsap.to(e.target.nextElementSibling, { width: "100%", backgroundColor: "#333", duration: 0.3 });
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const envoyerCommande = async (e: FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    if (!formData.fullName || !formData.phone || !formData.city || !formData.address) {
      alert("Veuillez remplir tous les champs obligatoires.");
      setIsSubmitting(false);
      return;
    }

    try {
      const orderProducts = items.map(item => `${item.name} (x${item.quantity})`).join(', ');

      const { error } = await supabase
        .from('orders')
        .insert([
          {
            nom_complet: formData.fullName,
            telephone: formData.phone,
            ville: formData.city,
            adresse: formData.address,
            produit: orderProducts,
            quantite: items.reduce((acc, item) => acc + item.quantity, 0),
            prix_total: cartTotal,
            statut: "en attente"
          }
        ]);

      if (error) throw error;
      
      setIsSuccess(true);
      window.scrollTo(0, 0);
      clearCart();
    } catch (error) {
      console.error("Erreur lors de l'envoi :", error);
      alert("Une erreur s'est produite lors de l'envoi de votre commande. Veuillez réessayer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleButtonEnter = (e: React.MouseEvent) => {
    gsap.to(e.currentTarget, { scale: 1.02, boxShadow: "0 0 20px rgba(37,99,235,0.4)", duration: 0.3 });
  };
  const handleButtonLeave = (e: React.MouseEvent) => {
    gsap.to(e.currentTarget, { scale: 1, boxShadow: "none", duration: 0.3 });
  };
  const handleButtonDown = (e: React.MouseEvent) => {
    gsap.to(e.currentTarget, { scale: 0.98, duration: 0.1 });
  };
  const handleButtonUp = (e: React.MouseEvent) => {
    gsap.to(e.currentTarget, { scale: 1.02, duration: 0.1 });
  };

  if (items.length === 0 && !isSuccess) {
    return null; // Will redirect
  }

  return (
    <>
      <Helmet>
        <title>Checkout - MAEVN WATCHES</title>
        <meta name="description" content="Finalisez votre commande de montres MAEVN WATCHES. Paiement sécurisé à la livraison au Maroc." />
      </Helmet>

      <main className="min-h-screen bg-[#0a0a0a] text-white flex flex-col">
        {isSuccess ? (
          <section className="flex-1 flex items-center justify-center py-32">
            <div className="container mx-auto px-6 max-w-2xl text-center">
              <div className="p-16 border border-white/10 rounded-2xl bg-[#111]">
                <CheckCircle2 className="w-24 h-24 text-blue-600 mx-auto mb-8" />
                <h2 className="text-2xl md:text-3xl font-bold mb-4 tracking-[0.2em] uppercase">Order Confirmed</h2>
                <p className="text-sm text-white/60 mb-8 leading-relaxed">Merci pour votre confiance. Notre équipe vous contactera dans les prochaines 24h pour valider la livraison.</p>
                <button 
                  onClick={() => navigate('/')}
                  className="bg-white text-[#0a0a0a] font-bold py-4 px-8 rounded-full uppercase tracking-widest text-xs hover:bg-gray-200 transition-colors"
                >
                  Retour à l'accueil
                </button>
              </div>
            </div>
          </section>
        ) : (
          <section id="commande" className="flex-1 py-12 md:py-24" ref={container}>
            <div className="container mx-auto px-6 max-w-6xl">
              <div className="flex items-center gap-4 mb-12">
                <button onClick={() => navigate('/catalogue')} className="text-white/50 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest">
                  ← Retour au catalogue
                </button>
              </div>

              <div className="flex flex-col lg:flex-row gap-16 lg:gap-24">
                
                {/* FORM COLUMN */}
                <div className="checkout-col w-full lg:w-1/2">
                  <h2 className="text-[10px] md:text-xs uppercase tracking-[0.3em] mb-12 text-white/50 font-bold">Détails de livraison</h2>
                  
                  <form ref={formRef} onSubmit={envoyerCommande} className="space-y-8">
                    <div className="relative">
                      <label className="block text-[10px] text-white/40 mb-2 uppercase tracking-widest font-bold">Nom complet *</label>
                      <input 
                        type="text" 
                        name="fullName"
                        required
                        value={formData.fullName}
                        onChange={handleChange}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        className="w-full bg-transparent border-none outline-none py-2 text-white text-sm placeholder-white/20 transition-all font-bold"
                        placeholder="Ex: Ahmed Alaoui"
                      />
                      <div className="h-[1px] w-full bg-[#333] absolute bottom-0 left-0 origin-left"></div>
                    </div>
                    
                    <div className="relative">
                      <label className="block text-[10px] text-white/40 mb-2 uppercase tracking-widest font-bold">Téléphone *</label>
                      <input 
                        type="tel" 
                        name="phone"
                        required
                        value={formData.phone}
                        onChange={handleChange}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        className="w-full bg-transparent border-none outline-none py-2 text-white text-sm placeholder-white/20 transition-all font-bold"
                        placeholder="06 00 00 00 00"
                        dir="ltr"
                      />
                      <div className="h-[1px] w-full bg-[#333] absolute bottom-0 left-0 origin-left"></div>
                    </div>
                    
                    <div className="relative">
                      <label className="block text-[10px] text-white/40 mb-2 uppercase tracking-widest font-bold">Ville *</label>
                      <input 
                        type="text" 
                        name="city"
                        required
                        value={formData.city}
                        onChange={handleChange}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        className="w-full bg-transparent border-none outline-none py-2 text-white text-sm placeholder-white/20 transition-all font-bold"
                        placeholder="Casablanca"
                      />
                      <div className="h-[1px] w-full bg-[#333] absolute bottom-0 left-0 origin-left"></div>
                    </div>
                    
                    <div className="relative">
                      <label className="block text-[10px] text-white/40 mb-2 uppercase tracking-widest font-bold">Adresse complète *</label>
                      <input 
                        type="text" 
                        name="address"
                        required
                        value={formData.address}
                        onChange={handleChange}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        className="w-full bg-transparent border-none outline-none py-2 text-white text-sm placeholder-white/20 transition-all font-bold"
                        placeholder="Quartier, Rue, N°"
                      />
                      <div className="h-[1px] w-full bg-[#333] absolute bottom-0 left-0 origin-left"></div>
                    </div>
                  </form>
                </div>

                {/* SUMMARY COLUMN */}
                <div className="checkout-col w-full lg:w-1/2 bg-[#111] p-8 md:p-12 rounded-2xl relative border border-white/5 h-fit">
                  <h2 className="text-[10px] md:text-xs uppercase tracking-[0.3em] mb-12 text-white/50 font-bold">Résumé de la commande</h2>
                  
                  <div className="space-y-6 mb-8 max-h-[40vh] overflow-y-auto pr-2">
                    {items.map(item => (
                      <div key={item.id} className="flex items-center gap-6">
                        <div className="w-20 h-20 rounded-xl overflow-hidden checkout-img bg-[#1a1a1a] flex-shrink-0 flex items-center justify-center p-2">
                          <img src={item.image} alt={`Résumé commande montre ${item.name}`} className="w-full h-full object-contain mix-blend-lighten opacity-90" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold text-sm mb-1 uppercase tracking-wider">{item.name}</h3>
                          <p className="text-white/40 text-xs uppercase tracking-widest">Quantité: {item.quantity}</p>
                        </div>
                        <div className="text-right">
                          <span className="font-bold">{item.price * item.quantity} DH</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="h-[1px] w-full bg-white/10 mb-8"></div>
                  
                  <div className="flex justify-between items-end mb-12">
                    <span className="text-[10px] uppercase tracking-widest text-white/50 font-bold">Total à payer</span>
                    <span className="text-3xl md:text-4xl font-bold tracking-tighter">{cartTotal} <span className="text-xl">DH</span></span>
                  </div>
                  
                  <button 
                    onClick={envoyerCommande}
                    disabled={isSubmitting}
                    onMouseEnter={handleButtonEnter}
                    onMouseLeave={handleButtonLeave}
                    onMouseDown={handleButtonDown}
                    onMouseUp={handleButtonUp}
                    className="w-full bg-blue-600 text-white font-bold py-5 rounded-2xl uppercase tracking-widest text-xs hover:bg-blue-500 transition-colors disabled:opacity-50"
                  >
                    {isSubmitting ? "Traitement..." : "Confirmer Ma Commande"}
                  </button>
                  <p className="text-[9px] text-center mt-6 text-white/30 uppercase tracking-widest">
                    Paiement sécurisé à la livraison
                  </p>
                </div>
                
              </div>
            </div>
          </section>
        )}
      </main>
    </>
  );
}
