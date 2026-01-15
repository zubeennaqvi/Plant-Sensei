import { useRoute } from "wouter";
import { useAnalysisResults } from "@/hooks/use-analysis";
import { Loader2, AlertCircle, CheckCircle2, Cloud, ThermometerSun, Info, Droplets, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";
import { StressBadge } from "@/components/StressBadge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { motion } from "framer-motion";

export default function Results() {
  const [, params] = useRoute("/results/:id");
  const id = params ? parseInt(params.id) : 0;
  const { data, isLoading, error } = useAnalysisResults(id);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary/30">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-primary mx-auto" />
          <h2 className="text-2xl font-display font-bold text-foreground">Fetching Results...</h2>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <AlertCircle className="w-12 h-12 text-destructive mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Result Not Found</h2>
          <p className="text-muted-foreground">We couldn't retrieve the analysis result. It may have been deleted or the ID is invalid.</p>
        </div>
      </div>
    );
  }

  const { stressResult, gpsData, weather } = data;
  const isHealthy = stressResult.stressLevel.toLowerCase().includes("healthy");

  return (
    <div className="min-h-screen py-12 bg-secondary/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="grid lg:grid-cols-3 gap-8"
        >
          {/* Left Column: Image & Quick Status */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="p-2 overflow-hidden bg-white/50 backdrop-blur border-white/20 shadow-lg">
              <div className="aspect-[3/4] rounded-xl overflow-hidden relative bg-black/5">
                {/* In a real app, this would be the uploaded image URL. Using a placeholder for demo based on status */}
                <img 
                  src={isHealthy 
                    ? "https://images.unsplash.com/photo-1598512752271-33f913a5af13?q=80&w=2070&auto=format&fit=crop" 
                    : "https://images.unsplash.com/photo-1516054575922-f0b8eeadec1a?q=80&w=2074&auto=format&fit=crop"} 
                  alt="Analyzed Plant" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-4 left-4">
                  <StressBadge level={stressResult.stressLevel} className="shadow-lg backdrop-blur-md bg-white/90" />
                </div>
              </div>
            </Card>

            <Card className="p-6 space-y-4">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Info className="w-5 h-5 text-primary" />
                Capture Details
              </h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Date</span>
                  <span className="font-medium">{new Date(gpsData.capturedAt || Date.now()).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Plant Type</span>
                  <span className="font-medium">{gpsData.plantName}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-muted-foreground">Location</span>
                  <span className="font-medium flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {gpsData.latitude.toFixed(2)}, {gpsData.longitude.toFixed(2)}
                  </span>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column: Detailed Analysis */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-8 shadow-xl border-t-4 border-t-primary">
              <div className="flex items-start justify-between mb-8">
                <div>
                  <h1 className="text-3xl font-display font-bold text-foreground mb-2">Analysis Report</h1>
                  <p className="text-muted-foreground">ID: #{stressResult.id.toString().padStart(6, '0')}</p>
                </div>
                <div className={`p-3 rounded-full ${isHealthy ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {isHealthy ? <CheckCircle2 className="w-8 h-8" /> : <AlertCircle className="w-8 h-8" />}
                </div>
              </div>

              {/* Stats Grid */}
              <div className="grid sm:grid-cols-2 gap-6 mb-8">
                <div className="p-6 rounded-2xl bg-secondary/30 space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">NDVI Value</p>
                  <div className="flex items-end gap-2">
                    <span className="text-4xl font-bold text-primary">{stressResult.ndviValue.toFixed(2)}</span>
                    <span className="text-sm text-muted-foreground mb-1">/ 1.00</span>
                  </div>
                  <Progress value={stressResult.ndviValue * 100} className="h-2 mt-2" />
                </div>

                <div className="p-6 rounded-2xl bg-secondary/30 space-y-2">
                  <p className="text-sm font-medium text-muted-foreground">Growth Stage</p>
                  <p className="text-2xl font-bold text-foreground">{stressResult.stageOfGrowth || "Vegetative"}</p>
                  <p className="text-xs text-muted-foreground">Estimated based on visual characteristics</p>
                </div>
              </div>

              {/* Recommendation Section */}
              <div className="space-y-4 mb-8">
                <h3 className="text-xl font-bold">AI Recommendations</h3>
                <div className="p-6 rounded-2xl bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/10">
                  <p className="leading-relaxed text-foreground/80">
                    {stressResult.recommendation || "Maintain current watering schedule. The plant shows signs of healthy growth. Ensure adequate sunlight exposure for at least 6 hours daily."}
                  </p>
                </div>
              </div>

              <Separator className="my-8" />

              {/* Environmental Context */}
              <div>
                <h3 className="text-xl font-bold mb-6">Environmental Context</h3>
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl border flex items-center gap-4">
                    <div className="p-3 bg-orange-100 text-orange-600 rounded-full">
                      <ThermometerSun className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Temperature</p>
                      <p className="font-bold">{weather?.temperature || 24}°C</p>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl border flex items-center gap-4">
                    <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
                      <Droplets className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Humidity</p>
                      <p className="font-bold">{weather?.humidity || 65}%</p>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl border flex items-center gap-4">
                    <div className="p-3 bg-gray-100 text-gray-600 rounded-full">
                      <Cloud className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Conditions</p>
                      <p className="font-bold capitalize">{weather?.condition || "Clear"}</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
