import { fireEvent, render, screen } from "@testing-library/react";
import NodeSearchInput from "./NodeSearchInput";

const mockSearch = {
  query: "t cell",
  setQuery: jest.fn(),
  results: [],
  isOpen: true,
  setIsOpen: jest.fn(),
  isLoading: false,
  error: false,
  highlightedIndex: -1,
  containerRef: { current: null },
  clearSearch: jest.fn(),
  handleKeyDown: jest.fn(),
};

jest.mock("hooks", () => ({
  useSearch: () => mockSearch,
  useSearchCombobox: jest.requireActual("hooks/useSearchCombobox").useSearchCombobox,
}));
jest.mock("utils", () => ({
  getCollectionColor: () => "#336699",
  getCollectionDisplayName: (name) => name,
  getLabel: (item) => item.label || item._id,
}));

describe("NodeSearchInput", () => {
  // jsdom has no scrollIntoView.
  beforeEach(() => {
    Element.prototype.scrollIntoView = jest.fn();
  });

  afterEach(() => {
    delete Element.prototype.scrollIntoView;
    mockSearch.error = false;
    mockSearch.results = [];
    mockSearch.highlightedIndex = -1;
  });

  const withResults = () => {
    mockSearch.results = [
      { _id: "CL/1", label: "T cell" },
      { _id: "CL/2", label: "B cell" },
    ];
  };

  it("is a combobox that keeps the highlighted option in view and marks nodes already in the phase", () => {
    withResults();
    mockSearch.highlightedIndex = 1;
    render(<NodeSearchInput onSelectNode={jest.fn()} existingNodeIds={["CL/2"]} />);

    const input = screen.getByRole("combobox", { name: "Search for an origin node" });
    expect(input).toHaveAttribute("aria-controls", screen.getByRole("listbox").id);
    const [added, existing] = screen.getAllByRole("option");
    expect(input).toHaveAttribute("aria-activedescendant", existing.id);
    expect(added).toHaveAttribute("aria-disabled", "false");
    expect(existing).toHaveAttribute("aria-disabled", "true");
    expect(existing).toHaveAttribute("aria-selected", "true");
    expect(Element.prototype.scrollIntoView.mock.instances).toEqual([existing]);
  });

  it("Enter adds the first result when none is highlighted", () => {
    withResults();
    const onSelectNode = jest.fn();
    render(<NodeSearchInput onSelectNode={onSelectNode} />);
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
    expect(onSelectNode).toHaveBeenCalledWith("CL/1");
  });

  it("adds a clicked result, but not one already in the phase", () => {
    withResults();
    const onSelectNode = jest.fn();
    render(<NodeSearchInput onSelectNode={onSelectNode} existingNodeIds={["CL/1"]} />);
    fireEvent.click(screen.getByRole("option", { name: /T cell/ }));
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "Enter" });
    expect(onSelectNode).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("option", { name: /B cell/ }));
    expect(onSelectNode).toHaveBeenCalledWith("CL/2");
  });

  it("shows the failure message and no empty state when the search errored", () => {
    mockSearch.error = true;
    render(<NodeSearchInput onSelectNode={jest.fn()} />);

    expect(screen.getByText("Search failed. Try again.", { ignore: "output" })).toBeInTheDocument();
    expect(screen.queryByText("No results found")).not.toBeInTheDocument();
  });

  it("shows the empty state after a completed empty search", () => {
    render(<NodeSearchInput onSelectNode={jest.fn()} />);

    expect(screen.getByText("No results found", { ignore: "output" })).toBeInTheDocument();
    expect(screen.queryByText("Search failed. Try again.")).not.toBeInTheDocument();
  });

  it("keeps a polite live region that announces the settled state", () => {
    render(<NodeSearchInput onSelectNode={jest.fn()} />);
    const region = screen.getByRole("status");
    expect(region).toHaveAttribute("aria-live", "polite");
    expect(region).toHaveTextContent("No results found");
  });

  it("announces nothing while loading", () => {
    mockSearch.isLoading = true;
    render(<NodeSearchInput onSelectNode={jest.fn()} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    mockSearch.isLoading = false;
  });
});
