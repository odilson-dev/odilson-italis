"use client";

import Image from "next/image";

import { useMutation, useQuery } from "convex/react";
import { useRef, useState } from "react";

import { toast } from "sonner";
import TitleHeader from "../components/TitleHeader";
import { useLocale } from "../i18n/LocaleContext";
import { api } from "../../convex/_generated/api";

const Contact = () => {
  const { t, locale } = useLocale();
  const settings = useQuery(api.settings.get);
  const submitContact = useMutation(api.emails.submitContact);
  const formRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });

  const contactImage =
    settings?.resolvedContactImageUrl ?? "/images/shooting-2.png";
  const toName = settings?.contactToName ?? "Odilson Italis";

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    try {
      await submitContact({
        name: form.name,
        email: form.email,
        message: form.message,
        locale: locale === "fr" ? "fr" : "en",
      });

      toast.success(t.contact.successTitle(form.name), {
        description: t.contact.successDescription,
        duration: 5000,
      });

      setForm({
        name: "",
        email: "",
        message: "",
      });
    } catch (error) {
      console.error(error);
      toast.error(t.contact.errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="contact" className="flex-center section-padding">
      <div className="w-full h-full md:px-10 px-5">
        <TitleHeader title={t.contact.title} sub={t.contact.sub} />
        <div className="grid-12-cols mt-16">
          <div className="xl:col-span-5">
            <div className="flex-center card-border rounded-xl p-10">
              <form
                ref={formRef}
                onSubmit={handleSubmit}
                className="w-full flex flex-col gap-7"
              >
                <div>
                  <label htmlFor="name">{t.contact.nameLabel}</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder={t.contact.namePlaceholder}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="email">{t.contact.emailLabel}</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder={t.contact.emailPlaceholder}
                    required
                  />
                </div>

                <div>
                  <label htmlFor="message">{t.contact.messageLabel}</label>
                  <textarea
                    id="message"
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder={t.contact.messagePlaceholder}
                    rows={5}
                    required
                  />
                </div>

                <button type="submit" disabled={loading} data-cta="contact_submit">
                  <div
                    className={`cta-button group ${
                      loading ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    <div className="bg-circle" />
                    <p className="text">
                      {loading ? t.contact.sending : t.contact.send}
                    </p>
                    <div className="arrow-wrapper">
                      <Image
                        src="/images/arrow-down.svg"
                        alt="arrow"
                        width={20}
                        height={20}
                        unoptimized
                      />
                    </div>
                  </div>
                </button>
              </form>
            </div>
          </div>
          <div className="xl:col-span-7 min-h-96 flex justify-center items-center">
            <div className="w-[80%] h-[80%]  hover:cursor-grab rounded-3xl overflow-hidden">
              <Image
                className="block h-auto w-full"
                src={contactImage}
                alt={toName}
                width={900}
                height={700}
                unoptimized={contactImage.startsWith("http")}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
