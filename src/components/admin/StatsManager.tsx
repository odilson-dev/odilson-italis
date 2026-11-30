"use client";

import { useMutation, useQuery } from "convex/react";
import { useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { adminToastError, adminToastSuccess } from "@/lib/adminToast";
import LocalizedPair from "./LocalizedPair";

export default function StatsManager() {
  const counters = useQuery(api.editorial.listAllCounters);
  const seedFromLocales = useMutation(api.editorial.seedFromLocales);
  const createCounter = useMutation(api.editorial.createCounter);
  const updateCounter = useMutation(api.editorial.updateCounter);
  const removeCounter = useMutation(api.editorial.removeCounter);

  const [busy, setBusy] = useState(false);

  if (counters === undefined) {
    return <p className="text-sm text-[var(--admin-muted)]">Chargement...</p>;
  }

  const needsSeed = counters.length === 0;

  return (
    <div className="admin-stack">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="admin-card-title">Statistiques</h2>
          <p className="admin-card-copy">
            Chiffres affichés juste après la section À propos (années, projets,
            etc.).
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {needsSeed ? (
            <button
              type="button"
              className="admin-btn-ghost"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  const result = await seedFromLocales({});
                  adminToastSuccess(
                    result.skipped
                      ? "Le contenu éditorial existe déjà."
                      : "Contenu éditorial importé.",
                  );
                } catch (err) {
                  adminToastError(err, "Échec de l'import.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Importer le contenu actuel
            </button>
          ) : null}
          <button
            type="button"
            className="admin-btn-primary"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await createCounter({
                  value: 0,
                  suffix: "+",
                  label: { en: "New metric", fr: "Nouvelle métrique" },
                  order: counters.length,
                  published: true,
                });
                adminToastSuccess("Statistique ajoutée.");
              } catch (err) {
                adminToastError(err, "Ajout impossible.");
              } finally {
                setBusy(false);
              }
            }}
          >
            Ajouter une statistique
          </button>
        </div>
      </div>

      {counters.length === 0 ? (
        <div className="admin-card">
          <p className="admin-card-copy">
            Aucune statistique pour le moment. Importez le contenu actuel ou
            ajoutez une entrée.
          </p>
        </div>
      ) : (
        counters.map((item) => (
          <CounterRow
            key={item._id}
            item={item}
            disabled={busy}
            onSave={async (payload) => {
              setBusy(true);
              try {
                await updateCounter(payload);
                adminToastSuccess("Statistique enregistrée.");
              } catch (err) {
                adminToastError(err, "Échec de l'enregistrement.");
              } finally {
                setBusy(false);
              }
            }}
            onRemove={async () => {
              if (!window.confirm("Supprimer cette statistique ?")) return;
              setBusy(true);
              try {
                await removeCounter({ id: item._id });
                adminToastSuccess("Statistique supprimée.");
              } catch (err) {
                adminToastError(err, "Suppression impossible.");
              } finally {
                setBusy(false);
              }
            }}
          />
        ))
      )}
    </div>
  );
}

function CounterRow({
  item,
  disabled,
  onSave,
  onRemove,
}: {
  item: {
    _id: Id<"counterItems">;
    value: number;
    suffix: string;
    label: { en: string; fr: string };
    order: number;
    published: boolean;
  };
  disabled?: boolean;
  onSave: (payload: {
    id: Id<"counterItems">;
    value: number;
    suffix: string;
    label: { en: string; fr: string };
    order: number;
    published: boolean;
  }) => Promise<void>;
  onRemove: () => Promise<void>;
}) {
  const [value, setValue] = useState(item.value);
  const [suffix, setSuffix] = useState(item.suffix);
  const [labelEn, setLabelEn] = useState(item.label.en);
  const [labelFr, setLabelFr] = useState(item.label.fr);
  const [order, setOrder] = useState(item.order);
  const [published, setPublished] = useState(item.published);

  return (
    <div className="admin-form admin-card admin-stack">
      <LocalizedPair
        id={`counter-${item._id}`}
        labelEn="Label (EN)"
        labelFr="Label (FR)"
        valueEn={labelEn}
        valueFr={labelFr}
        onChangeEn={setLabelEn}
        onChangeFr={setLabelFr}
        disabled={disabled}
      />
      <div className="grid gap-5 md:grid-cols-3">
        <div>
          <label htmlFor={`counter-value-${item._id}`}>Valeur</label>
          <input
            id={`counter-value-${item._id}`}
            type="number"
            value={value}
            onChange={(event) => setValue(Number(event.target.value) || 0)}
            disabled={disabled}
          />
        </div>
        <div>
          <label htmlFor={`counter-suffix-${item._id}`}>Suffixe</label>
          <input
            id={`counter-suffix-${item._id}`}
            value={suffix}
            onChange={(event) => setSuffix(event.target.value)}
            disabled={disabled}
          />
        </div>
        <div>
          <label htmlFor={`counter-order-${item._id}`}>Ordre</label>
          <input
            id={`counter-order-${item._id}`}
            type="number"
            min={0}
            value={order}
            onChange={(event) => setOrder(Number(event.target.value) || 0)}
            disabled={disabled}
          />
        </div>
      </div>
      <label className="flex items-center gap-2 !mb-0">
        <input
          type="checkbox"
          checked={published}
          onChange={(event) => setPublished(event.target.checked)}
          disabled={disabled}
          className="!w-auto"
        />
        <span>Publié</span>
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="admin-btn-primary"
          disabled={disabled}
          onClick={() =>
            onSave({
              id: item._id,
              value,
              suffix: suffix.trim(),
              label: { en: labelEn.trim(), fr: labelFr.trim() },
              order,
              published,
            })
          }
        >
          Enregistrer
        </button>
        <button
          type="button"
          className="admin-btn-ghost"
          disabled={disabled}
          onClick={onRemove}
        >
          Supprimer
        </button>
      </div>
    </div>
  );
}
