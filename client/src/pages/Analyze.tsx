import { useState } from "react";
import { useLocation } from "wouter";
import { UploadZone } from "@/components/UploadZone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { MapPin, Loader2, ArrowRight } from "lucide-react";
import { useAnalyzeImage } from "@/hooks/use-analysis";
import { useToast } from "@/hooks/use-toast";
import { useCrops } from "@/hooks/use-crops";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";

export default function Analyze() {
  const [, setLocation] = useLocation();
  const { mutate: analyze, isPending } = useAnalyzeImage();
  const { data: crops } = useCrops();
  const { toast } = useToast();

  const [file, setFile] = useState<File | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [plantName, setPlantName] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);

  const handleGetLocation = () => {
    setLocationLoading(true);
    if (!navigator.geolocation) {
      toast({
        title: "Error",
        description: "Geolocation is not supported by your browser.",
        variant: "destructive",
      });
      setLocationLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationLoading(false);
        toast({ title: "Location Acquired", description: "Successfully retrieved GPS coordinates." });
      },
      () => {
        toast({
          title: "Error",
          description: "Unable to retrieve your location.",
          variant: "destructive",
        });
        setLocationLoading(false);
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!file || !plantName || !coords) {
      toast({
        title: "Missing Information",
        description: "Please provide an image, plant name, and location.",
        variant: "destructive",
      });
      return;
    }

    const formData = new FormData();
    formData.append("image", file);
    formData.append("plantName", plantName);
    formData.append("latitude", coords.lat.toString());
    formData.append("longitude", coords.lng.toString());

    analyze(formData, {
      onSuccess: (data) => {
        setLocation(`/results/${data.stressResult.id}`);
      },
    });
  };

  return (
    <div className="min-h-screen py-12 bg-secondary/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        <div className="mb-10 text-center space-y-4">
          <h1 className="text-4xl font-display font-bold text-foreground">
            Start Analysis
          </h1>
          <p className="text-muted-foreground text-lg">
            Upload an image to detect stress levels and get instant health insights.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card className="p-8 shadow-xl border-border/50 bg-white/80 backdrop-blur-sm">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Step 1: Upload */}
              <div className="space-y-4">
                <Label className="text-base font-semibold text-foreground">1. Upload Plant Image</Label>
                <UploadZone onFileSelect={setFile} selectedFile={file} />
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                {/* Step 2: Plant Details */}
                <div className="space-y-4">
                  <Label className="text-base font-semibold text-foreground">2. Select Plant Type</Label>
                  <Select onValueChange={setPlantName} value={plantName}>
                    <SelectTrigger className="w-full h-12 bg-background">
                      <SelectValue placeholder="Select a crop..." />
                    </SelectTrigger>
                    <SelectContent>
                      {crops?.map((crop) => (
                        <SelectItem key={crop.id} value={crop.plantName}>
                          {crop.plantName}
                        </SelectItem>
                      )) || <SelectItem value="loading" disabled>Loading...</SelectItem>}
                      <SelectItem value="Other">Other (General Analysis)</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    Choosing the correct plant type helps refine the stress analysis model.
                  </p>
                </div>

                {/* Step 3: Location */}
                <div className="space-y-4">
                  <Label className="text-base font-semibold text-foreground">3. Location Data</Label>
                  <div className="space-y-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleGetLocation}
                      disabled={locationLoading || !!coords}
                      className="w-full h-12 border-dashed border-primary/40 text-primary hover:text-primary hover:bg-primary/5"
                    >
                      {locationLoading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : (
                        <MapPin className="mr-2 h-4 w-4" />
                      )}
                      {coords ? "Location Acquired" : "Get Current Location"}
                    </Button>
                    {coords && (
                      <div className="bg-secondary/50 p-3 rounded-lg text-xs font-mono text-muted-foreground flex justify-between">
                        <span>Lat: {coords.lat.toFixed(4)}</span>
                        <span>Lng: {coords.lng.toFixed(4)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Submit Action */}
              <div className="pt-4">
                <Button
                  type="submit"
                  disabled={isPending}
                  className="w-full h-14 text-lg font-semibold rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Processing Analysis...
                    </>
                  ) : (
                    <>
                      Run Analysis
                      <ArrowRight className="ml-2 h-5 w-5" />
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
