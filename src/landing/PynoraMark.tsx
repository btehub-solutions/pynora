export default function PynoraMark({ monochrome = false }: { monochrome?: boolean }) {
  return (
    <svg className="pynora-mark" viewBox="0 0 32 32" aria-hidden="true">
      <path
        className={monochrome ? "art-paper" : "art-amber"}
        d="M2 3h20l8 8v11H12v7H2zm10 8v4h10v-2l-2-2z"
        fillRule="evenodd"
      />
      {!monochrome && (
        <>
          <path className="art-coral" d="M2 17h28v5H12v7H2Z" />
          <path className="art-red" d="M2 24h10v5H2Z" />
        </>
      )}
    </svg>
  );
}
