import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Playground from "./Playground";
import { SVI_COHORT } from "../data/cohort";
import { confusionAt, netBenefit, prevalence, treatAll } from "../engine";

// Integration test (NOT a smoke test): drive the real coupled slider and assert
// the on-screen 2x2 and net-benefit readout equal the ENGINE's outputs at that
// pt. This tests the wiring from control -> engine -> UI, not the rendering lib.
function renderPlayground(initialPt?: number) {
  const entry = initialPt ? `/?pt=${initialPt}` : "/";
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <Playground />
    </MemoryRouter>,
  );
}

function setSlider(percent: number) {
  const slider = screen.getByRole("slider", { name: /threshold probability/i });
  fireEvent.change(slider, { target: { value: String(percent) } });
}

function expectMatrixMatchesEngine(pt: number) {
  const conf = confusionAt(SVI_COHORT, pt);
  expect(screen.getByTestId("cm-tp").textContent).toBe(String(conf.tp));
  expect(screen.getByTestId("cm-fp").textContent).toBe(String(conf.fp));
  expect(screen.getByTestId("cm-fn").textContent).toBe(String(conf.fn));
  expect(screen.getByTestId("cm-tn").textContent).toBe(String(conf.tn));
}

function expectReadoutMatchesEngine(pt: number) {
  const conf = confusionAt(SVI_COHORT, pt);
  const model = netBenefit(conf.tp, conf.fp, conf.n, pt);
  const ta = treatAll(prevalence(SVI_COHORT), pt);
  expect(screen.getByTestId("nb-model").textContent).toBe(model.toFixed(3));
  expect(screen.getByTestId("nb-treat-all").textContent).toBe(ta.toFixed(3));
  expect(screen.getByTestId("nb-treat-none").textContent).toBe("0.000");
}

describe("Playground integration: UI mirrors the engine", () => {
  it("shows the paper's worked example at the default pt = 10%", () => {
    renderPlayground();
    // Default is 10%: the 2x2 must be the paper's Table 1 exactly.
    expect(screen.getByTestId("cm-tp").textContent).toBe("65");
    expect(screen.getByTestId("cm-fp").textContent).toBe("225");
    expect(screen.getByTestId("cm-fn").textContent).toBe("22");
    expect(screen.getByTestId("cm-tn").textContent).toBe("590");
    expect(screen.getByTestId("nb-model").textContent).toBe("0.044");
  });

  it("keeps the 2x2 and readout equal to the engine as the slider moves", () => {
    renderPlayground();
    for (const percent of [2, 5, 10, 20, 35, 50]) {
      setSlider(percent);
      const pt = percent / 100;
      expectMatrixMatchesEngine(pt);
      expectReadoutMatchesEngine(pt);
    }
  });

  it("reflects a shared deep-link pt from the URL", () => {
    renderPlayground(0.05);
    expectMatrixMatchesEngine(0.05);
    expectReadoutMatchesEngine(0.05);
  });

  it("exposes a screen-reader data-table alternative for the chart", () => {
    renderPlayground();
    const details = screen.getByText(/view as data table/i);
    expect(details).toBeInTheDocument();
    // The table carries the same three series as the chart.
    const figure = screen.getByRole("figure");
    expect(within(figure).getByRole("table")).toBeInTheDocument();
  });
});
