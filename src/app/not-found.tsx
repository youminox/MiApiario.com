import Link from "next/link";

export default function NotFound() {
  return (
    <section className="pb-24 pt-32">
      <div className="wrap max-w-2xl text-center">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#c8101a]">
          Error 404
        </p>
        <h1 className="ravel-h mt-4 text-5xl sm:text-6xl">Esta colmena no está aquí.</h1>
        <p className="mt-5 text-base text-[#100d0c]/80">
          La guía o página que buscas no existe o ha cambiado de ruta. Puedes volver a la portada,
          explorar nuestras comparativas apícolas o calcular tu inversión por colmenas.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/" className="btn">
            Ir al inicio
          </Link>
          <Link
            href="/calculadora/"
            className="inline-flex min-h-[56px] items-center rounded-full border-2 border-[#100d0c] px-7 text-base font-black text-[#100d0c] transition-colors hover:bg-[#100d0c] hover:text-white"
          >
            Abrir Calculadora Apícola
          </Link>
        </div>
      </div>
    </section>
  );
}
