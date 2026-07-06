import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CheckCircle2, Gift } from "lucide-react";
import { Helmet } from "react-helmet-async";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

export default function ThankYou() {
  const location = useLocation();
  const navigate = useNavigate();
  const iconRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only allow access if navigated here with orderSuccess state
    if (!location.state?.orderSuccess) {
      navigate('/', { replace: true });
    }
  }, [location, navigate]);

  useGSAP(() => {
    if (iconRef.current) {
      gsap.fromTo(iconRef.current,
        { scale: 0.5, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.8, ease: "back.out(1.5)" }
      );
    }
  }, { scope: iconRef });

  if (!location.state?.orderSuccess) return null;

  return (
    <>
      <Helmet>
        <title>Merci - MAEVN WATCHES</title>
      </Helmet>

      <main className="min-h-screen bg-[#0a0a0a] text-white flex flex-col items-center justify-center py-20 px-6">
        <div className="max-w-xl w-full bg-[#111] border border-white/10 rounded-[24px] p-10 md:p-16 text-center">
          <div ref={iconRef} className="flex justify-center mb-8">
            <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-12 h-12 text-green-500" />
            </div>
          </div>
          
          <h1 className="text-2xl md:text-3xl font-medium uppercase tracking-[0.1em] mb-6">
            Merci pour votre commande !
          </h1>
          
          <p className="text-gray-400 text-sm md:text-base leading-relaxed mb-8">
            Nous vous contacterons très rapidement par WhatsApp pour confirmer votre commande et valider la livraison.
          </p>
          
          <div className="bg-white/5 border border-white/10 rounded-xl p-5 mb-10 flex items-center justify-center gap-4">
            <Gift className="w-6 h-6 text-yellow-500 flex-shrink-0" />
            <span className="text-sm font-medium">
              🎁 Une surprise bonus vous attend à l'ouverture du colis !
            </span>
          </div>
          
          <button 
            onClick={() => navigate('/catalogue')}
            className="w-full sm:w-auto bg-white text-[#0a0a0a] font-medium py-4 px-10 rounded-full uppercase tracking-widest text-xs hover:bg-gray-200 transition-colors active:scale-95"
          >
            Continuer mes achats
          </button>
        </div>
      </main>
    </>
  );
}
