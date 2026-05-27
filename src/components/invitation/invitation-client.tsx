"use client";

import { useEffect, useState, useRef, useTransition } from "react";
import { submitRSVP } from "@/lib/actions/rsvp";
import { submitWish } from "@/lib/actions/wishes";
import { trackVisit } from "@/lib/actions/analytics";
import { toast } from "sonner";
import { 
  Heart, 
  Volume2, 
  VolumeX, 
  Calendar, 
  MapPin, 
  Gift, 
  Copy, 
  Check, 
  Send,
  MessageSquare,
  Sparkles,
  Loader2
} from "lucide-react";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import staticText from "@/data/static-content.json";

export function InvitationClient({
  guest,
  settings,
  initialWishes,
}: {
  guest: any;
  settings: any;
  initialWishes: any[];
}) {
  const { invitation } = staticText;
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Audio setup
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const musicUrl = settings.music?.[0]?.fileUrl || "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3";

  // RSVP Form state
  const [rsvpStatus, setRsvpStatus] = useState<"HADIR" | "TIDAK_HADIR">("HADIR");
  const [rsvpCount, setRsvpCount] = useState(1);
  const [rsvpNotes, setRsvpNotes] = useState("");

  // Wish Form state
  const [wishName, setWishName] = useState(guest?.name || "");
  const [wishMessage, setWishMessage] = useState("");
  const [localWishes, setLocalWishes] = useState<any[]>(initialWishes);

  // Countdown timer setup
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const eventDate = settings.events?.[0]?.date ? new Date(settings.events[0].date) : new Date(Date.now() + 864000000);

  useEffect(() => {
    // Log visit
    if (guest && guest.slug) {
      trackVisit(guest.slug, navigator.userAgent);
    }

    // Countdown logic
    const calculateTimeLeft = () => {
      const difference = +eventDate - +new Date();
      let timeLeftTemp = { days: 0, hours: 0, minutes: 0, seconds: 0 };

      if (difference > 0) {
        timeLeftTemp = {
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60),
        };
      }
      setTimeLeft(timeLeftTemp);
    };

    const timer = setInterval(calculateTimeLeft, 1000);
    calculateTimeLeft();

    return () => {
      clearInterval(timer);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handleOpenInvitation = () => {
    setIsOpen(true);
    // Play audio
    const audio = new Audio(musicUrl);
    audio.loop = settings.music?.[0]?.loop ?? true;
    audio.play().then(() => {
      audioRef.current = audio;
      setIsPlaying(true);
    }).catch((err) => {
      console.warn("Autoplay was blocked by browser", err);
    });
  };

  const toggleMusic = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      });
    }
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success("Nomor rekening berhasil disalin!");
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleRSVPSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await submitRSVP(guest.id, {
        name: guest.name,
        status: rsvpStatus,
        guestsCount: rsvpStatus === "HADIR" ? rsvpCount : 0,
        notes: rsvpNotes,
      });

      if (res.success) {
        toast.success("Konfirmasi RSVP Anda berhasil dikirim!");
      } else {
        toast.error("Gagal mengirim konfirmasi RSVP");
      }
    });
  };

  const handleWishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishMessage.trim()) return;

    startTransition(async () => {
      const res = await submitWish({
        name: wishName,
        message: wishMessage,
      });

      if (res.success) {
        toast.success("Ucapan Anda berhasil dikirim! Menunggu moderasi admin.");
        setWishMessage("");
        
        // Show pending wish locally for instant feedback
        const mockNewWish = {
          id: `local-wish-${Date.now()}`,
          name: wishName,
          message: wishMessage,
          status: "APPROVED", // Temporarily render approved on local list
          createdAt: new Date(),
        };
        setLocalWishes([mockNewWish, ...localWishes]);
      } else {
        toast.error("Gagal mengirim ucapan");
      }
    });
  };

  // COVER SCREEN (FULL SCREEN COVER LAYER)
  if (!isOpen) {
    return (
      <div 
        className="fixed inset-0 z-50 flex flex-col items-center justify-between text-center p-6 bg-cover bg-center text-white"
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(15, 23, 42, 0.45), rgba(15, 23, 42, 0.85)), url(${settings.galleries?.[0]?.imageUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?w=1600"})`
        }}
      >
        <div className="pt-16 space-y-2">
          <span className="text-sm font-semibold tracking-widest text-pink-300 uppercase block">{invitation.cover.title}</span>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white mt-1">
            {settings.groom?.nickname || "Groom"} &amp; {settings.bride?.nickname || "Bride"}
          </h1>
        </div>

        <div className="bg-white/10 backdrop-blur-md rounded-3xl p-8 border border-white/15 max-w-sm w-full space-y-4 shadow-2xl">
          <span className="text-xs text-pink-200 uppercase font-bold tracking-wider block">{invitation.cover.specialInvite}</span>
          <div className="text-slate-100 font-semibold text-lg">{guest?.name || "Tamu Undangan"}</div>
          {guest?.category && (
            <span className="inline-flex px-2 py-0.5 bg-pink-500/25 text-pink-200 text-[10px] uppercase tracking-wider font-bold rounded-full border border-pink-500/30">
              Kategori: {guest.category}
            </span>
          )}
          
          <button
            onClick={handleOpenInvitation}
            className="w-full mt-4 bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-bold py-3.5 px-6 rounded-2xl shadow-lg transition-transform hover:scale-[1.03] flex items-center justify-center gap-2"
          >
            <Heart className="h-5 w-5 fill-white animate-pulse" />
            <span>{invitation.cover.openButton}</span>
          </button>
        </div>

        <div className="pb-10 text-xs text-white/50">
          {invitation.cover.footer} &bull; {new Date().getFullYear()}
        </div>
      </div>
    );
  }

  // PUBLIC WEDDING INVITATION DISPLAY
  return (
    <div className="min-h-screen bg-rose-50/40 text-slate-800 font-sans relative overflow-x-hidden pb-16">
      
      {/* Background Floating Elements */}
      <div className="absolute top-10 right-0 h-64 w-64 bg-pink-100/30 rounded-full blur-3xl -z-10" />
      <div className="absolute bottom-20 left-0 h-80 w-80 bg-rose-100/40 rounded-full blur-3xl -z-10" />

      {/* Floating Audio Controller */}
      <button
        onClick={toggleMusic}
        className="fixed bottom-6 right-6 z-40 h-12 w-12 rounded-full bg-pink-550/95 hover:bg-pink-600 text-white flex items-center justify-center shadow-lg transition-transform active:scale-95"
      >
        {isPlaying ? <Volume2 className="h-5 w-5 animate-spin" style={{ animationDuration: '6s' }} /> : <VolumeX className="h-5 w-5" />}
      </button>

      {/* Hero Header */}
      <section className="min-h-screen flex flex-col items-center justify-center text-center p-6 bg-cover bg-center relative"
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(255,255,255,0.7), rgba(253,244,245,0.95)), url(${settings.galleries?.[0]?.imageUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?w=1600"})`
        }}
      >
        <span className="text-xs uppercase font-bold tracking-widest text-rose-500 mb-2">{invitation.hero.subtitle}</span>
        <h2 className="text-5xl sm:text-6xl font-serif text-rose-950 font-bold mb-4">
          {settings.groom?.nickname || "Groom"} &amp; {settings.bride?.nickname || "Bride"}
        </h2>
        
        {/* Countdown display */}
        <div className="grid grid-cols-4 gap-3 sm:gap-6 mt-8 max-w-sm sm:max-w-md w-full">
          {[
            { label: invitation.hero.countdown.days, value: timeLeft.days },
            { label: invitation.hero.countdown.hours, value: timeLeft.hours },
            { label: invitation.hero.countdown.minutes, value: timeLeft.minutes },
            { label: invitation.hero.countdown.seconds, value: timeLeft.seconds },
          ].map((item) => (
            <div key={item.label} className="bg-white/80 border border-pink-100 rounded-2xl p-3 shadow-sm backdrop-blur-sm">
              <span className="text-xl sm:text-2xl font-bold font-mono text-rose-900 block">{item.value}</span>
              <span className="text-[10px] text-slate-400 font-semibold uppercase">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Groom & Bride Details */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center space-y-16">
        <div className="space-y-4">
          <Heart className="h-8 w-8 text-rose-500 fill-rose-500 mx-auto" />
          <h3 className="text-2xl font-bold text-rose-950">{invitation.mempelai.title}</h3>
          <p className="text-slate-500 text-sm max-w-md mx-auto leading-relaxed">
            {invitation.mempelai.intro}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Groom Profile */}
          <div className="space-y-4 p-6 bg-white/60 border border-pink-50/50 rounded-3xl shadow-sm backdrop-blur-sm">
            <img
              src={settings.groom?.photoUrl || "https://images.unsplash.com/photo-1519741497674-611481863552?w=500"}
              alt="Groom Photo"
              className="h-44 w-44 rounded-full object-cover border-4 border-white shadow-md mx-auto"
            />
            <h4 className="text-xl font-bold text-slate-900">{settings.groom?.name}</h4>
            <div className="text-xs text-slate-500">
              {invitation.mempelai.groomParentLabel} <br />
              <span className="font-semibold text-slate-750 block mt-1">{settings.groom?.fatherName} &amp; {settings.groom?.motherName}</span>
            </div>
          </div>

          {/* Bride Profile */}
          <div className="space-y-4 p-6 bg-white/60 border border-pink-50/50 rounded-3xl shadow-sm backdrop-blur-sm">
            <img
              src={settings.bride?.photoUrl || "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=500"}
              alt="Bride Photo"
              className="h-44 w-44 rounded-full object-cover border-4 border-white shadow-md mx-auto"
            />
            <h4 className="text-xl font-bold text-slate-900">{settings.bride?.name}</h4>
            <div className="text-xs text-slate-500">
              {invitation.mempelai.brideParentLabel} <br />
              <span className="font-semibold text-slate-750 block mt-1">{settings.bride?.fatherName} &amp; {settings.bride?.motherName}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Perjalanan Cinta (Timeline Story) */}
      {settings.stories && settings.stories.length > 0 && (
        <section className="max-w-3xl mx-auto px-6 py-20 space-y-12">
          <div className="text-center space-y-2">
            <Heart className="h-8 w-8 text-rose-500 mx-auto" />
            <h3 className="text-2xl font-bold text-rose-950">{invitation.timeline.title}</h3>
            <p className="text-slate-500 text-xs max-w-sm mx-auto">
              {invitation.timeline.subtitle}
            </p>
          </div>

          <div className="relative border-l-2 border-pink-200 ml-4 md:ml-40 space-y-12 py-2">
            {settings.stories.map((story: any) => (
              <div key={story.id} className="relative pl-6 md:pl-10">
                {/* Timeline node */}
                <span className="absolute -left-2.5 top-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white border-2 border-rose-500 shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
                </span>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                  {/* Date/Year tag */}
                  <div className="md:col-span-3 text-xs font-bold text-rose-800 md:-ml-48 md:text-right md:pr-6 pt-1">
                    {new Date(story.date).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric"
                    })}
                  </div>

                  {/* Card Content */}
                  <div className="md:col-span-9 bg-white border border-pink-100/50 rounded-3xl p-5 shadow-sm space-y-3 hover:shadow-md transition-shadow">
                    <h4 className="font-bold text-slate-800 text-sm">{story.title}</h4>
                    {story.imageUrl && (
                      <div className="relative aspect-video w-full rounded-2xl overflow-hidden shadow-inner border border-slate-100 bg-slate-50">
                        <img
                          src={story.imageUrl}
                          alt={story.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}
                    <p className="text-xs text-slate-600 leading-relaxed font-light">{story.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Events & Venues Details */}
      <section className="bg-gradient-to-b from-rose-100/30 to-pink-50/20 py-20 px-6">
        <div className="max-w-4xl mx-auto space-y-12">
          <div className="text-center space-y-2">
            <Calendar className="h-8 w-8 text-rose-500 mx-auto" />
            <h3 className="text-2xl font-bold text-rose-950">{invitation.events.title}</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {settings.events?.map((evt: any) => (
              <div key={evt.id} className="bg-white border border-pink-100/50 rounded-3xl p-8 shadow-sm space-y-4">
                <span className="inline-flex px-3 py-1 bg-pink-100 text-pink-700 text-xs font-bold rounded-full uppercase tracking-wider">
                  {evt.title}
                </span>
                <div className="space-y-1.5 text-slate-700">
                  <p className="text-sm font-semibold">
                    {new Date(evt.date).toLocaleDateString("id-ID", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric"
                    })}
                  </p>
                  <p className="text-xs text-slate-400">
                    Pukul {evt.startTime} - {evt.endTime || "Selesai"} {evt.timezone === "Asia/Jakarta" ? "WIB" : evt.timezone}
                  </p>
                </div>

                {evt.venue && (
                  <div className="border-t border-slate-100 pt-4 space-y-3">
                    <div className="flex gap-2 items-start text-xs text-slate-500">
                      <MapPin className="h-4 w-4 shrink-0 text-rose-500" />
                      <span>{evt.venue.address}</span>
                    </div>
                    <a
                      href={evt.venue.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-sm transition-transform active:scale-95"
                    >
                      <span>{invitation.events.viewMaps}</span>
                      <MapPin className="h-3.5 w-3.5 fill-white" />
                    </a>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Wedding Photo Gallery */}
      {settings.galleries?.length > 0 && (
        <section className="max-w-4xl mx-auto px-6 py-20 space-y-12">
          <div className="text-center space-y-2">
            <Heart className="h-8 w-8 text-rose-500 fill-rose-500 mx-auto" />
            <h3 className="text-2xl font-bold text-rose-950">{invitation.gallery.title}</h3>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {settings.galleries.map((pic: any) => (
              <div key={pic.id} className="relative rounded-2xl overflow-hidden shadow-sm border border-white/50 aspect-square group">
                <img
                  src={pic.imageUrl}
                  alt={pic.title || "Wedding Gallery"}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Amplop Digital / Gifts */}
      {settings.gifts?.length > 0 && (
        <section className="bg-rose-100/20 py-20 px-6 border-y border-pink-100/50">
          <div className="max-w-3xl mx-auto space-y-12 text-center">
            <div className="space-y-2">
              <Gift className="h-8 w-8 text-rose-500 mx-auto" />
              <h3 className="text-2xl font-bold text-rose-950">{invitation.gifts.title}</h3>
              <p className="text-slate-500 text-xs max-w-sm mx-auto">
                {invitation.gifts.intro}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
              {settings.gifts.map((item: any) => (
                <div key={item.id} className="bg-white border border-pink-100/60 rounded-3xl p-6 shadow-sm flex flex-col justify-between items-center text-center space-y-4">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 bg-pink-100 text-pink-700 rounded-full">
                      {item.type}
                    </span>
                    <span className="font-bold text-slate-800 text-sm block mt-2">{item.bankName}</span>
                    <span className="font-semibold text-lg text-rose-900 block font-mono mt-1">{item.accountNumber}</span>
                    <span className="text-xs text-slate-450 block">a.n. {item.accountHolder}</span>
                  </div>

                  {item.qrCodeUrl && (
                    <img
                      src={item.qrCodeUrl}
                      alt="QR Code Gift"
                      className="h-32 w-32 border border-slate-100 rounded-xl p-1.5 shadow-inner"
                    />
                  )}

                  <button
                    onClick={() => handleCopyText(item.accountNumber, item.id)}
                    className="w-full bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                  >
                    {copiedId === item.id ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4 text-slate-500" />}
                    <span>{copiedId === item.id ? invitation.gifts.copiedButton : invitation.gifts.copyButton}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* RSVP SUBMISSION FORM */}
      {guest && (
        <section className="max-w-xl mx-auto px-6 py-20 space-y-8">
          <div className="text-center space-y-2">
            <Heart className="h-8 w-8 text-rose-500 fill-rose-500 mx-auto" />
            <h3 className="text-2xl font-bold text-rose-950">{invitation.rsvp.title}</h3>
            <p className="text-slate-500 text-xs">
              {invitation.rsvp.intro}
            </p>
          </div>

          <Card className="border-pink-100 shadow-lg bg-white/90 rounded-3xl">
            <form onSubmit={handleRSVPSubmit}>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500">{invitation.rsvp.nameLabel}</label>
                  <Input value={guest.name} disabled className="bg-slate-50" />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500">{invitation.rsvp.statusLabel}</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button
                      type="button"
                      onClick={() => setRsvpStatus("HADIR")}
                      className={`py-3 px-4 rounded-2xl text-sm font-semibold border transition-all ${
                        rsvpStatus === "HADIR"
                          ? "bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-500/20"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-55"
                      }`}
                    >
                      {invitation.rsvp.statusHadir}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRsvpStatus("TIDAK_HADIR")}
                      className={`py-3 px-4 rounded-2xl text-sm font-semibold border transition-all ${
                        rsvpStatus === "TIDAK_HADIR"
                          ? "bg-rose-500 text-white border-rose-500 shadow-md shadow-rose-500/20"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-55"
                      }`}
                    >
                      {invitation.rsvp.statusTidakHadir}
                    </button>
                  </div>
                </div>

                {rsvpStatus === "HADIR" && (
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500">{invitation.rsvp.paxLabel}</label>
                    <Select
                      value={rsvpCount.toString()}
                      onValueChange={(val) => setRsvpCount(parseInt(val))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="1 Orang" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 Orang</SelectItem>
                        <SelectItem value="2">2 Orang</SelectItem>
                        <SelectItem value="3">3 Orang</SelectItem>
                        <SelectItem value="4">4 Orang</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500">{invitation.rsvp.notesLabel}</label>
                  <textarea
                    value={rsvpNotes}
                    onChange={(e) => setRsvpNotes(e.target.value)}
                    placeholder={invitation.rsvp.notesPlaceholder}
                    className="w-full text-slate-800 placeholder:text-slate-400 bg-white border border-slate-200 rounded-2xl p-3.5 text-sm min-h-[90px] focus:outline-none focus:ring-1 focus:ring-rose-400"
                  />
                </div>
              </CardContent>
              <CardFooter className="p-4 bg-rose-50/50 border-t border-rose-100 rounded-b-3xl justify-end">
                <Button type="submit" disabled={isPending} className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl py-2 px-5 text-sm font-semibold">
                  {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="mr-1.5 h-4 w-4" />}
                  <span>{invitation.rsvp.submitButton}</span>
                </Button>
              </CardFooter>
            </form>
          </Card>
        </section>
      )}

      {/* GUESTBOOK WISHES & DOAS */}
      <section className="max-w-2xl mx-auto px-6 py-12 space-y-8">
        <div className="text-center space-y-2">
          <MessageSquare className="h-8 w-8 text-rose-500 mx-auto" />
          <h3 className="text-2xl font-bold text-rose-950">{invitation.wishes.title}</h3>
          <p className="text-slate-500 text-xs">
            {invitation.wishes.intro}
          </p>
        </div>

        {/* Submission form */}
        <Card className="border-pink-100 shadow-md bg-white rounded-3xl">
          <form onSubmit={handleWishSubmit}>
            <CardContent className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">{invitation.wishes.nameLabel}</label>
                <Input
                  value={wishName}
                  onChange={(e) => setWishName(e.target.value)}
                  placeholder={invitation.wishes.namePlaceholder}
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500">{invitation.wishes.messageLabel}</label>
                <textarea
                  value={wishMessage}
                  onChange={(e) => setWishMessage(e.target.value)}
                  placeholder={invitation.wishes.messagePlaceholder}
                  className="w-full text-slate-800 placeholder:text-slate-400 bg-white border border-slate-200 rounded-2xl p-3.5 text-sm min-h-[90px] focus:outline-none focus:ring-1 focus:ring-rose-400"
                  required
                />
              </div>
            </CardContent>
            <CardFooter className="p-4 bg-rose-50/50 border-t border-rose-100 rounded-b-3xl justify-end">
              <Button type="submit" disabled={isPending} className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl py-2 px-5 text-sm font-semibold">
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="mr-1.5 h-4 w-4" />}
                <span>{invitation.wishes.submitButton}</span>
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Wishes Feed list */}
        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
          {localWishes.length > 0 ? (
            localWishes.map((w) => (
              <div key={w.id} className="p-5 bg-white border border-pink-100/50 rounded-2xl shadow-sm space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-slate-800 text-sm flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                    {w.name}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {new Date(w.createdAt).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short"
                    })}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed italic">"{w.message}"</p>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400 text-center py-6">{invitation.wishes.emptyState}</p>
          )}
        </div>
      </section>
    </div>
  );
}
