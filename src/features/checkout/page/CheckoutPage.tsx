import { useEffect, useMemo, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";

import Button from "@/components/Button";
import InputField from "@/components/InputField";
import { getSession } from "@/features/auth/service/authService";
import { useCheckoutForm } from "@/features/checkout/hooks/useCheckoutForm";

import { CheckoutSkeleton } from "@/features/checkout/components/CheckoutSkeleton";
import type { CheckoutSchema } from "@/features/checkout/schema/checkoutSchema";
import QRDummy from "@/components/QRDummy";
import { getEventById } from "@/features/events/service/eventService";
import type { EventRecord } from "@/features/events/types/event.types";
import { completePayment, createOrder } from "@/features/orders/service/orderService";
import PaymentMethods, {
  type CheckoutPaymentMethod,
} from "@/features/payment/components/PaymentMethods";
import Navbar from "@/components/Navbar";

const PAYMENT_OPTIONS: Array<{ label: string; value: CheckoutPaymentMethod }> = [
  { label: "QRIS Instan", value: "qris" },
  { label: "Transfer Bank (VA)", value: "va" },
  { label: "Kartu Debit / Kredit", value: "card" },
];

const PAYMENT_CONFIRMATION_SECONDS = 5;

const generateDummyVa = (orderId: string) => {
  let hash = 0;
  for (const char of orderId) hash = (hash * 31 + char.charCodeAt(0)) % 100000;
  return String(8001 + (hash % 9000)).padStart(8, "0");
};

const generateDummyCard = (orderId: string) => {
  let hash = 0;
  for (const char of orderId) hash = (hash * 31 + char.charCodeAt(0)) % 10000;
  return `•••• •••• •••• ${String(1000 + (hash % 9000)).padStart(4, "0")}`;
};

const PaymentWaitingPanel = ({
  method,
  orderId,
  secondsLeft,
}: {
  method: CheckoutPaymentMethod;
  orderId: string;
  secondsLeft: number;
}) => (
  <div className="flex flex-col items-center gap-4 text-center">
    {method === "qris" ? (
      <QRDummy orderId={orderId} />
    ) : method === "va" ? (
      <div className="flex flex-col items-center gap-1">
        <span className="font-label text-label-md text-light-on-surface-variant">Nomor Virtual Account</span>
        <span className="font-mono text-mono-lg tracking-widest text-brand-deep">{generateDummyVa(orderId)}</span>
        <span className="font-body text-body-sm text-light-on-surface-variant">Transfer ke nomor ini untuk menyelesaikan pembayaran</span>
      </div>
    ) : (
      <div className="flex flex-col items-center gap-1">
        <span className="font-label text-label-md text-light-on-surface-variant">Kartu yang akan diproses</span>
        <span className="font-mono text-mono-lg tracking-widest text-brand-deep">{generateDummyCard(orderId)}</span>
        <span className="font-body text-body-sm text-light-on-surface-variant">Data kartu uji coba, tidak disimpan</span>
      </div>
    )}
    <p className="font-label text-label-md text-light-on-surface-variant">
      Menunggu konfirmasi pembayaran · waktu tersisa {secondsLeft} detik
    </p>
  </div>
);

const formatRupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);

const CheckoutPage = () => {
  const { eventId = "" } = useParams();
  const [searchParams] = useSearchParams();

  const categoryId = searchParams.get("categoryId") ?? "";
  const qtyParam = Number(searchParams.get("qty"));
  const qty = Number.isInteger(qtyParam) && qtyParam > 0 ? qtyParam : 0;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useCheckoutForm();
  const paymentMethod = watch("paymentMethod");

  const [event, setEvent] = useState<EventRecord | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<'idle' | 'paying' | 'success' | 'error'>('idle');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [orderMethod, setOrderMethod] = useState<CheckoutPaymentMethod | null>(null);

  const category = useMemo(
    () => event?.categories.find((item) => item.id === categoryId) ?? null,
    [event, categoryId],
  );

  useEffect(() => {
    let active = true;

    const load = async () => {
      if (!eventId || !categoryId || qty < 1) {
        setLoadError("Pilihan tiket tidak valid. Kembali ke detail acara untuk memilih tribun.");
        setIsLoading(false);
        return;
      }

      try {
        const [eventData, sessionData] = await Promise.all([getEventById(eventId), getSession()]);
        if (!active) return;

        if (!eventData) {
          setLoadError("Acara tidak ditemukan.");
          return;
        }

        const selectedCategory = eventData.categories.find((item) => item.id === categoryId);
        if (!selectedCategory) {
          setLoadError("Kategori tiket tidak ditemukan.");
          return;
        }

        if (selectedCategory.remaining < qty) {
          setLoadError("Kuota tiket tidak mencukupi.");
          return;
        }

        setEvent(eventData);
        setValue("qty", qty);

        const user = sessionData.data.session?.user;
        if (user) {
          const metadata = user.user_metadata as { full_name?: string };
          if (metadata.full_name) setValue("fullName", metadata.full_name);
          if (user.email) setValue("email", user.email);
        }
      } catch (error) {
        if (active) setLoadError(error instanceof Error ? error.message : "Gagal memuat acara.");
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [eventId, categoryId, qty, setValue]);

  // Hitung mundur sebelum konfirmasi pembayaran dianggap berhasil.
  useEffect(() => {
    if (paymentStatus !== "paying") return;
    if (secondsLeft <= 0) {
      setPaymentStatus("success");
      return;
    }
    const timer = setTimeout(() => setSecondsLeft((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [paymentStatus, secondsLeft]);

  const completeCurrentPayment = async () => {
    if (!orderId || !orderMethod) return;
    try {
      await completePayment({ orderId, method: orderMethod });
      setPaymentStatus("success");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Pembayaran gagal. Coba lagi.");
      setPaymentStatus("error");
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null);
    setSecondsLeft(0);
    setOrderId(null);
    setOrderMethod(null);
    setPaymentStatus("idle");
    setIsSubmitting(true);

    try {
      const { orderId: newOrderId } = await createOrder({
        eventId,
        items: [{ categoryId, qty: values.qty }],
        buyer: {
          fullName: values.fullName,
          email: values.email,
          identityNumber: values.identityNumber,
          gender: values.gender,
        },
      });

      setOrderId(newOrderId);
      setOrderMethod(values.paymentMethod);
      setSecondsLeft(PAYMENT_CONFIRMATION_SECONDS);
      setPaymentStatus("paying");
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Gagal memesan tiket. Coba lagi.");
      setPaymentStatus("idle");
    } finally {
      setIsSubmitting(false);
    }
  });

  if (isLoading) {
    return (
      <main className="min-h-screen bg-light-surface text-light-on-surface">
        <Navbar />
        <div role="status">
          <span className="sr-only">Memuat checkout...</span>
          <CheckoutSkeleton />
        </div>
      </main>
    );
  }

  if (loadError || !event || !category) {
    return (
      <main className="min-h-screen bg-light-surface px-6 py-10 text-light-on-surface">
        <Navbar />
        <div className="mx-auto flex max-w-3xl flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-8">
          <p className="font-body text-body-md text-danger">{loadError ?? "Data tiket tidak tersedia."}</p>
          <Link
            to="/events"
            className="cursor-pointer font-label text-label-lg text-brand-deep hover:text-brand-blue"
          >
            Kembali ke Katalog
          </Link>
        </div>
      </main>
    );
  }

  const total = category.price * qty;
  const isFormLocked = paymentStatus === "paying" || paymentStatus === "success";

  return (
    <main className="min-h-screen bg-light-surface text-light-on-surface">
      <Navbar />
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-10 lg:px-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to={`/events/${eventId}`}
            className="cursor-pointer font-label text-label-lg text-brand-deep hover:text-brand-blue"
          >
            ← Kembali ke Detail Acara
          </Link>
          <nav aria-label="Tahapan pemesanan" className="flex flex-wrap items-center gap-2 font-label text-label-md text-light-outline">
            <span>1. Pilih Tribun</span>
            <span aria-hidden="true">/</span>
            <span className="text-brand-deep">2. Data &amp; Pembayaran</span>
            <span aria-hidden="true">/</span>
            <span>3. E-Tiket QR</span>
          </nav>
        </div>

        <form onSubmit={onSubmit} className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <section className="flex flex-col gap-5 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm lg:p-8">
              <header className="flex flex-col gap-1 border-b border-light-outline-variant pb-4">
                <h1 className="font-headline text-headline-md">Data Pemegang Tiket</h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Nama dan NIK harus sesuai identitas resmi untuk verifikasi di gerbang GBK.
                </p>
              </header>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InputField
                  labelName="Nama Lengkap"
                  required
                  error={errors.fullName?.message}
                  className="border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface"
                  disabled={isFormLocked}
                  {...register("fullName")}
                />
                <InputField
                  labelName="Nomor NIK / KTP"
                  required
                  error={errors.identityNumber?.message}
                  className="border-light-outline-variant bg-light-surface-container-lowest font-mono text-light-on-surface"
                  disabled={isFormLocked}
                  {...register("identityNumber")}
                />
                <InputField
                  labelName="Email E-Tiket"
                  type="email"
                  required
                  error={errors.email?.message}
                  className="border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface"
                  disabled={isFormLocked}
                  {...register("email")}
                />
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="gender" className="font-label text-label-lg text-light-on-surface">
                    Jenis Kelamin <span className="text-danger">*</span>
                  </label>
                  <select
                    id="gender"
                    className="h-11 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 font-body text-body-md text-light-on-surface focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                    disabled={isFormLocked}
                    {...register("gender")}
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
              </div>
            </section>

            <section className="flex flex-col gap-5 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm lg:p-8">
              <header className="flex flex-col gap-1 border-b border-light-outline-variant pb-4">
                <h2 className="font-headline text-headline-md">Metode Pembayaran</h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Pilih metode pembayaran instan yang paling nyaman untuk Anda.
                </p>
              </header>

              <div className="flex flex-col gap-3">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {PAYMENT_OPTIONS.map((option) => (
                    <PaymentMethods
                      key={option.value}
                      label={option.label}
                      value={option.value}
                      selected={paymentMethod === option.value}
                      onSelect={(value) =>
      setValue("paymentMethod", value as CheckoutSchema["paymentMethod"])}
                    />
                  ))}
                </div>

                {paymentMethod === "va" ? (
                  <div className="flex flex-col gap-1.5 pt-1">
                    <label htmlFor="bank-choice" className="font-label text-label-md text-light-on-surface-variant">
                      Pilih Bank
                    </label>
                    <select
                      id="bank-choice"
                      className="h-10 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 font-body text-body-md text-light-on-surface focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                    >
                      <option value="BCA">BCA Virtual Account</option>
                      <option value="Mandiri">Mandiri Virtual Account</option>
                      <option value="BNI">BNI Virtual Account</option>
                      <option value="BRI">BRI Virtual Account</option>
                    </select>
                  </div>
                ) : null}

                {paymentMethod === "card" ? (
                  <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
                    <InputField
                      labelName="Nomor Kartu"
                      error={errors.cardNumber?.message}
                      placeholder="4532 •••• •••• 1920"
                      className="border-light-outline-variant bg-light-surface-container-lowest font-mono text-light-on-surface sm:col-span-3"
                      disabled={isFormLocked}
                      {...register("cardNumber")}
                    />
                    <InputField
                      labelName="Masa Berlaku"
                      error={errors.cardExpiry?.message}
                      placeholder="BB/TT"
                      className="border-light-outline-variant bg-light-surface-container-lowest font-mono text-light-on-surface sm:col-span-2"
                      disabled={isFormLocked}
                      {...register("cardExpiry")}
                    />
                    <InputField
                      labelName="CVV"
                      error={errors.cardCvv?.message}
                      placeholder="123"
                      className="border-light-outline-variant bg-light-surface-container-lowest font-mono text-light-on-surface"
                      disabled={isFormLocked}
                      {...register("cardCvv")}
                    />
                  </div>
                ) : null}

              </div>
            </section>
          </div>

          <aside className="lg:sticky lg:top-8 lg:col-span-5">
            <div className="flex flex-col gap-6 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm lg:p-8">
              <header className="flex items-start gap-4 border-b border-light-outline-variant pb-5">
                {event.imageUrl ? (
                  <img
                    src={event.imageUrl}
                    alt={event.title}
                    width={80}
                    height={56}
                    className="h-14 w-20 shrink-0 rounded-md border border-light-outline-variant object-cover"
                  />
                ) : null}
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-brand-deep">
                    {event.eventDate} · {event.eventTime} {event.timeZone}
                  </span>
                  <h2 className="font-title text-title-md">{event.title}</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    {event.venue} · {category.name}
                  </p>
                </div>
              </header>

              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between font-body text-body-md text-light-on-surface-variant">
                  <span>
                    {qty} × {category.name}
                  </span>
                  <span className="font-mono text-mono-sm tabular-nums text-light-on-surface">
                    {formatRupiah(total)}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-light-outline-variant pt-3">
                  <span className="font-title text-title-md">Total Bayar</span>
                  <span className="font-headline text-headline-md tabular-nums text-brand-deep">
                    {formatRupiah(total)}
                  </span>
                </div>
              </div>

              {paymentStatus === "idle" || paymentStatus === "error" ? (
                <>
                  {submitError ? (
                    <div role="alert" className="rounded-lg border border-danger bg-danger/10 p-4 font-body text-body-md text-danger">
                      {submitError}
                    </div>
                  ) : null}
                  {paymentStatus === "error" ? (
                    <Button
                      type="button"
                      onClick={completeCurrentPayment}
                      className="w-full bg-brand-blue text-light-on-primary hover:bg-brand-deep"
                    >
                      Coba lagi
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-brand-blue text-light-on-primary hover:bg-brand-deep"
                    >
                      {isSubmitting ? "Memproses pembayaran…" : `Bayar ${formatRupiah(total)}`}
                    </Button>
                  )}
                </>
              ) : paymentStatus === "paying" ? (
                <PaymentWaitingPanel
                  method={orderMethod ?? paymentMethod}
                  orderId={orderId ?? ""}
                  secondsLeft={secondsLeft}
                />
              ) : (
                <div className="flex flex-col items-center gap-3 text-center">
                  <p className="font-body text-body-lg text-brand-deep">Pembayaran berhasil!</p>
                  <p className="font-label text-label-md text-light-on-surface-variant">
                    E-tiket siap diterbitkan.
                  </p>
                  <Button
                    type="button"
                    onClick={completeCurrentPayment}
                    className="w-full bg-brand-blue text-light-on-primary hover:bg-brand-deep"
                  >
                    Lihat E-Tiket
                  </Button>
                </div>
              )}

              <p className="text-center font-label text-label-md text-light-outline">
                Transaksi simulasi · E-tiket terbit setelah konfirmasi pembayaran
              </p>
            </div>
          </aside>
        </form>
      </div>
    </main>
  );
};

export default CheckoutPage;
