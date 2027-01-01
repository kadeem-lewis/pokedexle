import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/Field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/RadioGroup";
import { useAtom } from "jotai";
import { settingsAtom } from "@/atoms/GameAtoms";

export default function SettingsContent() {
  const [settings, setSettings] = useAtom(settingsAtom);
  return (
    <div>
      <FieldSet>
        <FieldLegend>Measurement System</FieldLegend>
        <RadioGroup
          defaultValue={settings.measurementSystem}
          onValueChange={(value) => setSettings({ ...settings, measurementSystem: value })}
        >
          <FieldLabel htmlFor="metric">
            <Field orientation="horizontal">
              <FieldContent>
                <FieldTitle>Metric</FieldTitle>
                <FieldDescription>
                  Display Pokémon height and weight in meters and kilograms
                </FieldDescription>
              </FieldContent>
              <RadioGroupItem value="metric" id="metric" />
            </Field>
          </FieldLabel>
          <FieldLabel htmlFor="imperial">
            <Field orientation="horizontal">
              <FieldContent>
                <FieldTitle>Imperial</FieldTitle>
                <FieldDescription>
                  Display Pokémon height and weight in feet and pounds
                </FieldDescription>
              </FieldContent>
              <RadioGroupItem value="imperial" id="imperial" />
            </Field>
          </FieldLabel>
        </RadioGroup>
      </FieldSet>
    </div>
  );
}
