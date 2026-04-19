'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "../Logo";

export function AboutPage() {
  return (
    <div className="p-4 lg:p-6 flex justify-center items-start">
      <Card className="w-full max-w-3xl">
        <CardHeader className="text-center">
            <Logo className="h-16 w-16 mx-auto" />
            <CardTitle className="text-3xl font-headline mt-4">CodeCrafter AI</CardTitle>
            <p className="text-muted-foreground">Yapay Zeka Destekli HTML Kod Üretimi ve İşbirliği</p>
        </CardHeader>
        <CardContent className="prose prose-invert prose-p:text-foreground/80 prose-headings:text-foreground mx-auto">
            <p>
              CodeCrafter AI, Google'ın Gemini yapay zekası tarafından desteklenen, hızlı web uygulaması geliştirme için 
              tasarlanmış güçlü, hepsi bir arada bir araçtır. İster deneyimli bir geliştirici olun, ister yeni başlıyor olun, 
              CodeCrafter AI basit bir fikirden eksiksiz, tek dosyalı bir HTML uygulamasına giden iş akışınızı hızlandırır.
            </p>
            
            <h3 className="font-headline">Temel Özellikler</h3>
            <ul>
                <li><strong>Yapay Zeka ile Kod Üretimi:</strong> Doğal bir dil isteminden anında HTML, CSS ve JavaScript oluşturun.</li>
                <li><strong>Akıllı İstem İyileştirme:</strong> Yapay zekanın basit fikirlerinizi daha iyi sonuçlar için ayrıntılı istemlere dönüştürmesine izin verin.</li>
                <li><strong>Canlı Düzenleyici ve Önizleme:</strong> Etkileşimli bir düzenleyici ve canlı önizleme bölmesi ile kodunuzun gerçek zamanlı olarak canlandığını görün.</li>
                <li><strong>Yapay Zeka Kod Asistanı:</strong> Kodunuzu anlayan bir yapay zeka ile sohbet edin. Düzenlemeler yapmasını, özellikleri geliştirmesini veya kavramları açıklamasını isteyin.</li>
                <li><strong>Yerel Proje Yönetimi:</strong> Projelerinizi doğrudan tarayıcınızda IndexedDB kullanarak kaydedin ve yönetin.</li>
                <li><strong>P2P İşbirliği:</strong> (Yakında) Projelerinizi paylaşın ve güvenli, eşler arası bir sohbet kullanarak arkadaşlarınızla gerçek zamanlı olarak işbirliği yapın.</li>
            </ul>

            <p>
              Next.js, shadcn/ui ve Genkit çatısı ile oluşturulan CodeCrafter AI, modern web teknolojilerinin
              ve üretken yapay zekanın gücünün bir vitrinidir.
            </p>
        </CardContent>
      </Card>
    </div>
  );
}
