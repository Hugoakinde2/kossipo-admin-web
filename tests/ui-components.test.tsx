import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badge, EmptyState, Button } from "@/components/ui";

describe("Composants UI", () => {
  it("Badge affiche son contenu", () => {
    render(<Badge tone="success">Libre</Badge>);
    expect(screen.getByText("Libre")).toBeInTheDocument();
  });

  it("EmptyState affiche le titre et la description", () => {
    render(<EmptyState title="Aucune table" description="Aucune table ne correspond à ce filtre." />);
    expect(screen.getByText("Aucune table")).toBeInTheDocument();
    expect(screen.getByText("Aucune table ne correspond à ce filtre.")).toBeInTheDocument();
  });

  it("Button désactivé ne déclenche pas onClick", async () => {
    let clicked = false;
    render(
      <Button disabled onClick={() => (clicked = true)}>
        Valider
      </Button>
    );
    const button = screen.getByText("Valider") as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    button.click();
    expect(clicked).toBe(false);
  });
});
