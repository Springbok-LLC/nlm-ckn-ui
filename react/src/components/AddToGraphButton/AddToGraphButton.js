import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toggleNodesSliceItem } from "../../store/nodesSlice";
import { useToast } from "../Toast";

/**
 * A  button to add or remove a node from the graph list.
 * It displays an icon-only state by default, with option for text passed in props.
 * @param {string} nodeId - The ID of the node this button controls.
 * @param {string} [text] - Optional text to display next to the icon.
 * Other props (e.g. tabIndex) go to the button.
 */
const AddToGraphButton = ({ nodeId, text, ...buttonProps }) => {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  // Select the list of node IDs from slice.
  const nodesSliceNodeIds = useSelector((state) => state.nodesSlice.originNodeIds);
  // Check if the specific node for this button is already in the list.
  const isAdded = nodesSliceNodeIds.includes(nodeId);

  const handleToggle = (e) => {
    // Stop the click from propagating to a parent link or element.
    e.preventDefault();
    e.stopPropagation();
    if (!isAdded) {
      showToast(
        <>
          Added as origin. <Link to="/graph">View Graph</Link>
        </>,
      );
    }
    dispatch(toggleNodesSliceItem(nodeId));
  };

  // Adjust class if text is present.
  const buttonClass = `add-to-graph-button ${isAdded ? "added" : ""} ${text ? "has-text" : ""}`;

  return (
    <button
      {...buttonProps}
      type="button"
      className={buttonClass}
      onClick={handleToggle}
      title={isAdded ? "Remove as origin" : "Add as origin"}
    >
      {/* Icon target */}
      <span className="icon-container" />
      {/* Render text if prop provided */}
      {text && <span className="text-container">{text}</span>}
    </button>
  );
};

export default AddToGraphButton;
