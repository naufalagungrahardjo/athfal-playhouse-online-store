import { format, parse } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export const PLAYSPACE_EVENT_TYPES = ["Kajian", "Kumpul Keluarga", "Kumpul Teman", "Playdate", "Olahraga", "Lainnya"];
export const PLAYSPACE_DURATIONS = ["2", "5", "8"];

export const PLAYSPACE_REQUIRED: { key: string; label: string }[] = [
  { key: "eventType", label: "Jenis Acara" },
  { key: "eventName", label: "Nama Acara" },
  { key: "eventDate", label: "Tanggal Pelaksanaan Acara" },
  { key: "reservationDuration", label: "Durasi Reservasi" },
  { key: "reservationTime", label: "Waktu Reservasi" },
  { key: "adultFemaleCount", label: "Jumlah Peserta Dewasa Perempuan" },
  { key: "adultMaleCount", label: "Jumlah Peserta Dewasa Laki-laki" },
  { key: "childCount", label: "Jumlah Peserta Anak" },
  { key: "childAgeRange", label: "Range Usia Anak" },
];

export const buildPlayspaceNotes = (f: Record<string, string>) => {
  const date = f.eventDate
    ? format(parse(f.eventDate, "yyyy-MM-dd", new Date()), "EEEE, d MMMM yyyy", { locale: idLocale })
    : "-";
  return [
    "[Reservasi Playspace]",
    `Jenis Acara: ${f.eventType || "-"}`,
    `Nama Acara: ${f.eventName || "-"}`,
    `Tanggal Pelaksanaan: ${date}`,
    `Durasi Reservasi: ${f.reservationDuration ? `${f.reservationDuration} jam` : "-"}`,
    `Waktu Reservasi: ${f.reservationTime || "-"}`,
    `Peserta Dewasa Perempuan: ${f.adultFemaleCount || "0"}`,
    `Peserta Dewasa Laki-laki: ${f.adultMaleCount || "0"}`,
    `Peserta Anak: ${f.childCount || "0"}`,
    `Range Usia Anak: ${f.childAgeRange || "-"}`,
  ].join("\n");
};

type Props = {
  formData: Record<string, string>;
  handleInputChange: (field: string, value: string) => void;
};

const PlayspaceFields = ({ formData, handleInputChange }: Props) => {
  const selectedDate = formData.eventDate ? parse(formData.eventDate, "yyyy-MM-dd", new Date()) : undefined;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const num = (key: string, label: string) => (
    <div>
      <Label htmlFor={key}>{label} *</Label>
      <Input
        id={key}
        type="number"
        min={0}
        inputMode="numeric"
        value={formData[key] || ""}
        onChange={(e) => handleInputChange(key, e.target.value)}
        required
      />
    </div>
  );

  return (
    <>
      <div>
        <Label>Jenis Acara *</Label>
        <Select value={formData.eventType || ""} onValueChange={(v) => handleInputChange("eventType", v)}>
          <SelectTrigger><SelectValue placeholder="Pilih jenis acara" /></SelectTrigger>
          <SelectContent>
            {PLAYSPACE_EVENT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="eventName">Nama Acara *</Label>
        <Input id="eventName" value={formData.eventName || ""} onChange={(e) => handleInputChange("eventName", e.target.value)} required />
      </div>
      <div>
        <Label>Tanggal Pelaksanaan Acara *</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button type="button" variant="outline" className={cn("w-full justify-start text-left font-normal", !selectedDate && "text-muted-foreground")}>
              <CalendarIcon className="mr-2 h-4 w-4" />
              {selectedDate ? format(selectedDate, "EEEE, d MMMM yyyy", { locale: idLocale }) : <span>Pilih tanggal</span>}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(d) => handleInputChange("eventDate", d ? format(d, "yyyy-MM-dd") : "")}
              disabled={(d) => d < today}
              initialFocus
              className={cn("p-3 pointer-events-auto")}
            />
          </PopoverContent>
        </Popover>
      </div>
      <div>
        <Label>Durasi Reservasi *</Label>
        <Select value={formData.reservationDuration || ""} onValueChange={(v) => handleInputChange("reservationDuration", v)}>
          <SelectTrigger><SelectValue placeholder="Pilih durasi" /></SelectTrigger>
          <SelectContent>
            {PLAYSPACE_DURATIONS.map((d) => <SelectItem key={d} value={d}>{d} jam</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="reservationTime">Waktu Reservasi *</Label>
        <Input id="reservationTime" value={formData.reservationTime || ""} onChange={(e) => handleInputChange("reservationTime", e.target.value)} placeholder="cth. 09.00 - 11.00 WIB" required />
        <p className="text-xs text-muted-foreground mt-1">Contoh: 09.00 - 11.00 WIB</p>
      </div>
      {num("adultFemaleCount", "Jumlah Peserta Dewasa Perempuan")}
      {num("adultMaleCount", "Jumlah Peserta Dewasa Laki-laki")}
      {num("childCount", "Jumlah Peserta Anak")}
      <div>
        <Label htmlFor="childAgeRange">Range Usia Anak *</Label>
        <Input id="childAgeRange" value={formData.childAgeRange || ""} onChange={(e) => handleInputChange("childAgeRange", e.target.value)} placeholder="cth. 2 - 6 tahun" required />
      </div>
    </>
  );
};

export default PlayspaceFields;

/** Parses notes written by buildPlayspaceNotes into label/value pairs (null if not a Playspace order). */
export const parsePlayspaceNotes = (notes?: string | null): Array<{ label: string; value: string }> | null => {
  if (!notes || !notes.includes("[Reservasi Playspace]")) return null;
  return notes
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l && l !== "[Reservasi Playspace]" && l.includes(":"))
    .map((l) => {
      const i = l.indexOf(":");
      return { label: l.slice(0, i).trim(), value: l.slice(i + 1).trim() };
    });
};
