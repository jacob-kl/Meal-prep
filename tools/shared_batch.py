"""Build serving metadata and nutrition for new, evenly mixed two-person recipes."""


def mixed_batch(batch_macros, jake_percent, instructions):
    """Split unrounded batch totals using the same percentage shown on the card."""
    if not 0 < jake_percent < 100:
        raise ValueError("Both people need a positive share of the batch")
    result = {"serving": {"jakePercent": jake_percent, "instructions": instructions}}
    for person, percent in (("jake", jake_percent), ("laine", 100 - jake_percent)):
        result[person] = {
            key: value if key == "netCarbs" else value * percent / 100
            for key, value in batch_macros.items()
        }
    return result
