"use client";

/* ================================================================
   One shared icon list for the website AND the admin icon picker.
   An icon name saved from the admin (e.g. "Signpost") is looked up
   here, so whatever the picker shows is exactly what the site renders.
   To offer a new icon: import it from lucide-react and add it to LUCIDE.
================================================================ */
import {
  Search, Sparkles, MapPin, Store, Tv, Film, Clapperboard, Video, Music,
  Radio, ShoppingBag, MonitorPlay, Building2, Signpost, Projector,
  Code2, Smartphone, Palette, Database, ShieldCheck, Crown, Star, Users,
  Handshake, CalendarDays, Newspaper, Trophy, PenTool, BarChart3, Target,
  Zap, Megaphone, Share2, Gamepad2, Lock, Layers, Bot, Workflow, Mic,
  BrainCircuit, Settings, Compass, TrendingUp, PhoneCall, Globe, Camera,
  Image, Heart, Mail, MessageCircle, Rocket, Lightbulb, Award, Briefcase,
  Bus, Car, Plane, Presentation, Monitor, Laptop, Printer, Ticket, Gift,
  Tag, Percent, LineChart, PieChart, Eye, ThumbsUp, Hash, AtSign, Link,
  Cloud, Server, Cpu, Wand2, Brush, Feather, Mic2, Headphones, Speaker,
  Volume2, Building, Landmark, School, Utensils, Shirt, Gem, Leaf, Sun,
  Flame, Shield, Fingerprint, Key, Wallet, CreditCard, Banknote, Receipt,
  Calculator, Clock, Timer, Bell, Flag, Map, Navigation, Truck, Package,
  Home, Factory, GraduationCap, BookOpen, FileText,
} from "lucide-react";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { config } from "@fortawesome/fontawesome-svg-core";
import {
  faFacebookF, faInstagram, faLinkedinIn, faYoutube, faXTwitter,
  faThreads, faGoogle, faMeta, faWhatsapp, faPinterestP, faSnapchat,
  faAmazon, faSpotify, faTelegram,
} from "@fortawesome/free-brands-svg-icons";

config.autoAddCss = false;

export const LUCIDE = {
  Search, Sparkles, MapPin, Store, Tv, Film, Clapperboard, Video, Music,
  Radio, ShoppingBag, MonitorPlay, Building2, Signpost, Projector,
  Code2, Smartphone, Palette, Database, ShieldCheck, Crown, Star, Users,
  Handshake, CalendarDays, Newspaper, Trophy, PenTool, BarChart3, Target,
  Zap, Megaphone, Share2, Gamepad2, Lock, Layers, Bot, Workflow, Mic,
  BrainCircuit, Settings, Compass, TrendingUp, PhoneCall, Globe, Camera,
  Image, Heart, Mail, MessageCircle, Rocket, Lightbulb, Award, Briefcase,
  Bus, Car, Plane, Presentation, Monitor, Laptop, Printer, Ticket, Gift,
  Tag, Percent, LineChart, PieChart, Eye, ThumbsUp, Hash, AtSign, Link,
  Cloud, Server, Cpu, Wand2, Brush, Feather, Mic2, Headphones, Speaker,
  Volume2, Building, Landmark, School, Utensils, Shirt, Gem, Leaf, Sun,
  Flame, Shield, Fingerprint, Key, Wallet, CreditCard, Banknote, Receipt,
  Calculator, Clock, Timer, Bell, Flag, Map, Navigation, Truck, Package,
  Home, Factory, GraduationCap, BookOpen, FileText,
};

export const BRANDS = {
  facebook: faFacebookF, instagram: faInstagram, linkedin: faLinkedinIn,
  youtube: faYoutube, x: faXTwitter, threads: faThreads,
  google: faGoogle, meta: faMeta, whatsapp: faWhatsapp,
  pinterest: faPinterestP, snapchat: faSnapchat, amazon: faAmazon,
  spotify: faSpotify, telegram: faTelegram,
};

/* Icon value format: "Signpost" (lucide) or "fa:instagram" (brand logo) */
export function SiteIcon({ name, fa, className = "size-5" }) {
  const brand = fa || (typeof name === "string" && name.startsWith("fa:") ? name.slice(3) : "");
  if (brand && BRANDS[brand]) {
    return <FontAwesomeIcon icon={BRANDS[brand]} className="h-4 w-4" />;
  }
  const I = LUCIDE[name] || Layers;
  return <I className={className} />;
}
