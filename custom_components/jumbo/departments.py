"""Departments of products: the root categories of the Jumbo catalog."""

from collections.abc import Iterable

from aiojumbo import Jumbo, JumboError

from .const import LOGGER

# The root categories in the order of the Jumbo catalog; Jumbo has no aisle layout of its stores
DEPARTMENTS = (
    "Aardappelen, groente en fruit",
    "Verse maaltijden en gemak",
    "Vlees, vis en vega",
    "Brood en gebak",
    "Zuivel, boter en eieren",
    "Vleeswaren, kaas en tapas",
    "Vega en plantaardig",
    "Conserven, soepen, sauzen, oliën",
    "Wereldkeukens, kruiden, pasta en rijst",
    "Ontbijt, broodbeleg en bakproducten",
    "Koek, snoep, chocolade en chips",
    "Tussendoortjes",
    "Koffie en thee",
    "Frisdrank en sappen",
    "Bier en wijn",
    "Diepvries",
    "Drogisterij en gezondheid",
    "Baby en kind",
    "Huishouden en dieren",
    "Non-food en HEMA",
    "Bewuste voeding",
)
_ORDER = {name: index for index, name in enumerate(DEPARTMENTS)}


def department_sort_key(department: str | None) -> tuple[int, str]:
    """Sort known departments in catalog order, then other departments by name, then items without one."""
    if department is None:
        return (len(DEPARTMENTS) + 1, "")
    return (_ORDER.get(department, len(DEPARTMENTS)), department)


async def async_lookup_departments(
    client: Jumbo, departments: dict[str, str | None], skus: Iterable[str]
) -> None:
    """Add the departments of products that are not in `departments` yet.

    Departments only sort and describe items, so a failed lookup is tried again on the next update.
    """
    if not (unknown := sorted(set(skus) - departments.keys())):
        return
    try:
        products = await client.get_products(unknown)
    except JumboError as err:
        LOGGER.debug("Could not look up the departments of %s: %s", unknown, err)
        return
    # Products Jumbo does not know anymore get no department
    departments.update(dict.fromkeys(unknown))
    departments.update({product.sku: product.root_category for product in products})
