'use client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAppContext } from "@/contexts/AppContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "../ui/switch";
import { RadioGroup, RadioGroupItem } from "../ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { clearAllData } from "@/lib/db";

export function SettingsPage() {
  const { 
    theme, 
    setTheme, 
    apiKey, 
    setApiKey,
    soundEffectsEnabled,
    setSoundEffectsEnabled,
    uiSize,
    setUiSize,
    playClickSound
  } = useAppContext();
  const { toast } = useToast();

  const handleSaveApiKey = () => {
    playClickSound();
    // The key is already updated on change, this button is for user confirmation
    toast({ title: "API Anahtarı Kaydedildi", description: "Gemini API anahtarınız tarayıcı deposuna kaydedildi."});
  }

  const handleClearData = async () => {
    playClickSound();
    try {
        await clearAllData();
        toast({
            title: "Veriler Temizlendi",
            description: "Tüm uygulama verileri başarıyla silindi. Uygulama yeniden başlatılıyor.",
        });
        setTimeout(() => {
            window.location.reload();
        }, 1500);
    } catch (error: any) {
        toast({
            title: "Veri Temizleme Başarısız",
            description: typeof error === 'string' ? error : (error.message || "Veritabanı silinirken bir hata oluştu."),
            variant: "destructive",
        });
    }
  };

  return (
    <div className="p-4 lg:p-6 space-y-6">
      <h1 className="text-2xl font-headline">Ayarlar</h1>
      
      <Card>
        <CardHeader>
          <CardTitle>Görünüm</CardTitle>
          <CardDescription>Uygulamanın görünümünü ve hissini özelleştirin.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid w-full max-w-sm items-center gap-2">
            <Label htmlFor="theme">Tema</Label>
            <Select value={theme} onValueChange={(value) => { playClickSound(); setTheme(value as any); }}>
              <SelectTrigger id="theme">
                <SelectValue placeholder="Tema seçin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Açık</SelectItem>
                <SelectItem value="dark">Koyu</SelectItem>
                <SelectItem value="system">Sistem</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid w-full max-w-sm items-center gap-2">
            <Label>Arayüz Boyutu</Label>
            <RadioGroup 
              defaultValue="medium" 
              value={uiSize} 
              onValueChange={(value) => { playClickSound(); setUiSize(value as any); }} 
              className="flex gap-4"
            >
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="small" id="r-small" />
                    <Label htmlFor="r-small">Küçük</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="medium" id="r-medium" />
                    <Label htmlFor="r-medium">Orta</Label>
                </div>
                <div className="flex items-center space-x-2">
                    <RadioGroupItem value="large" id="r-large" />
                    <Label htmlFor="r-large">Büyük</Label>
                </div>
            </RadioGroup>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Genel</CardTitle>
          <CardDescription>Genel uygulama ayarları.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <Switch id="sound-effects" checked={soundEffectsEnabled} onCheckedChange={setSoundEffectsEnabled} />
            <Label htmlFor="sound-effects">Ses Efektlerini Etkinleştir</Label>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>API Yapılandırması</CardTitle>
          <CardDescription>
            Google Gemini API Anahtarınızı yönetin. Anahtarınız yalnızca tarayıcınızın yerel deposunda güvenli bir şekilde saklanır.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
           <div className="space-y-2">
            <Label htmlFor="api-key">Gemini API Anahtarı</Label>
            <Input 
              id="api-key"
              type="password" 
              placeholder="API anahtarınızı buraya yapıştırın"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
          </div>
          <Button onClick={handleSaveApiKey}>API Anahtarını Kaydet</Button>
           <p className="text-sm text-muted-foreground pt-4">
            **Önemli Not:** API anahtarınız istemci tarafında (tarayıcınızda) saklanır. Ancak, mevcut uygulama mimarisi, kod oluşturma gibi sunucu tarafı eylemleri için anahtarın projenin kök dizinindeki `.env.local` dosyasında ayarlanmasını gerektirir. Bu ayarı değiştirmek uygulamanın yeniden başlatılmasını gerektirir.
          </p>
          <div className="mt-2 p-4 bg-muted rounded-md font-code text-sm">
            GEMINI_API_KEY=YOUR_API_KEY_HERE
          </div>
        </CardContent>
      </Card>

      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="text-destructive">Tehlikeli Alan</CardTitle>
          <CardDescription>
            Bu eylemler geri alınamaz. Lütfen dikkatli olun.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">Tüm Uygulama Verilerini Sil</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Kesinlikle emin misiniz?</AlertDialogTitle>
                <AlertDialogDescription>
                  Bu eylem, tüm kayıtlı projeleriniz ve P2P sohbet verileriniz dahil olmak üzere tüm uygulama verilerinizi kalıcı olarak silecektir. Bu işlem geri alınamaz.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>İptal</AlertDialogCancel>
                <AlertDialogAction onClick={handleClearData} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Evet, tüm verileri sil
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </CardContent>
      </Card>
    </div>
  );
}
