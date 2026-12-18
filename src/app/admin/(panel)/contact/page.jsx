"use client";

import { Plus, RotateCcw } from "lucide-react";
import { useSection } from "../../_components/useSection";
import { Button, Card, ErrorBox, Field, Loading, PageHeader, RowControls, SaveBar, TextArea, TextInput, move, removeAt, replaceAt } from "../../_components/ui";

export default function ContactAdmin() {
  const s = useSection("contact");

  if (s.loading) return <Loading />;
  if (s.error) return <ErrorBox message={s.error} onRetry={s.reload} />;

  const c = s.data;
  const set = (patch) => s.setData({ ...c, ...patch });
  const f = (key) => ({ value: c[key], onChange: (v) => set({ [key]: v }) });
  const socials = c.socials || [];

  return (
    <div>
      <PageHeader title="Contact Details" desc="Used in the website header, footer, Contact Us page, packages page and Google business schema.">
        <Button onClick={s.resetToDefault} disabled={s.info.source === "default"}>
          <RotateCcw className="size-4" /> Restore original
        </Button>
      </PageHeader>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Phone & Email">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Primary phone *" hint="Shown first everywhere">
              <TextInput {...f("phone")} placeholder="+91 82874 77783" />
            </Field>
            <Field label="Second phone">
              <TextInput {...f("phone2")} placeholder="+91 92666 12221" />
            </Field>
            <Field label="Landline">
              <TextInput {...f("landline")} placeholder="011-461-20491" />
            </Field>
            <Field label="WhatsApp number" hint="With country code, numbers only (e.g. 919266612221)">
              <TextInput {...f("whatsapp")} placeholder="919266612221" />
            </Field>
            <Field label="Email *" className="sm:col-span-2">
              <TextInput type="email" {...f("email")} placeholder="info@cybertricksmedia.com" />
            </Field>
            <Field label="Working hours" className="sm:col-span-2">
              <TextInput {...f("hours")} placeholder="Mon–Sat, 10 AM – 7 PM" />
            </Field>
          </div>
        </Card>

        <Card title="Office Address">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Street address" className="sm:col-span-2">
              <TextArea rows={2} {...f("address")} />
            </Field>
            <Field label="City">
              <TextInput {...f("city")} />
            </Field>
            <Field label="PIN code">
              <TextInput {...f("pincode")} />
            </Field>
            <Field label="“Get Directions” link" className="sm:col-span-2" hint="Google Maps link that opens in a new tab">
              <TextInput {...f("mapLink")} placeholder="https://maps.google.com/?q=..." />
            </Field>
            <Field
              label="Map embed link"
              className="sm:col-span-2"
              hint="Google Maps → Share → Embed a map → copy only the link inside src=&quot;…&quot;"
            >
              <TextArea rows={3} {...f("mapEmbed")} placeholder="https://www.google.com/maps/embed?pb=..." />
            </Field>
          </div>
        </Card>

        <Card
          title="Social Links"
          desc="Icons are picked automatically for Facebook, Instagram, LinkedIn, YouTube, X/Twitter, Pinterest and WhatsApp."
          className="xl:col-span-2"
        >
          <div className="space-y-2">
            {socials.map((so, i) => (
              <div key={i} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                <TextInput className="sm:w-48" value={so.name} onChange={(v) => set({ socials: replaceAt(socials, i, { ...so, name: v }) })} placeholder="Instagram" />
                <TextInput value={so.href} onChange={(v) => set({ socials: replaceAt(socials, i, { ...so, href: v }) })} placeholder="https://..." />
                <RowControls
                  index={i}
                  length={socials.length}
                  onMove={(d) => set({ socials: move(socials, i, d) })}
                  onRemove={() => set({ socials: removeAt(socials, i) })}
                />
              </div>
            ))}
            <Button size="sm" onClick={() => set({ socials: [...socials, { name: "", href: "" }] })}>
              <Plus className="size-3.5" /> Add social link
            </Button>
          </div>
        </Card>
      </div>

      <SaveBar dirty={s.dirty} saving={s.saving} onSave={s.save} onDiscard={s.discard} status={s.status} />
    </div>
  );
}
