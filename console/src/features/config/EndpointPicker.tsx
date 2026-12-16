import { useMemo } from "react";
import type { FieldValues } from "react-hook-form";
import { useSnapshot } from "@/api/hooks";
import type { EndpointKind } from "@/api/types";
import { PickerInput } from "@/components/FormFields";
import { endpointKindLabel, endpointStatus } from "@/lib/status";
import { slugify } from "./configDocument";

/** An endpoint of the configuration being edited, as the pickers offer it. */
export interface EndpointOption {
  id: string;
  label: string;
  kind: EndpointKind;
  enabled: boolean;
}

interface EndpointPickerProps {
  /** The form path of the chosen endpoint's id. */
  name: string;
  label: string;
  endpoints: readonly EndpointOption[];
  isRequired?: boolean;
  validate?: (value: string | null, values: FieldValues) => true | string;
}

/**
 * An endpoint field: each endpoint with its kind and live state, so a wrong choice is easy to
 * see. Only this field follows the snapshot, which arrives every second, so the rest of a
 * large form does not render again with it.
 */
export function EndpointPicker({ endpoints, ...field }: EndpointPickerProps) {
  const snapshot = useSnapshot();
  const options = useMemo(() => {
    const states = new Map(snapshot.data?.endpoints.map((each) => [each.id, each.state]));
    return endpoints.map((endpoint) => {
      const state = states.get(endpoint.id);
      const status = endpoint.enabled
        ? state === undefined
          ? null
          : endpointStatus(state).label
        : "Disabled";
      // An id that is not the label's usual slug tells same-named endpoints apart.
      const description = [
        endpointKindLabel(endpoint.kind),
        status,
        endpoint.id === slugify(endpoint.label) ? null : endpoint.id,
      ]
        .filter(Boolean)
        .join(" · ");
      return { id: endpoint.id, label: endpoint.label, description };
    });
  }, [endpoints, snapshot.data]);
  return <PickerInput {...field} options={options} />;
}
