-- Keep links between local Markdown files usable in the published HTML.
function Link(link)
  local path, suffix = link.target:match("^([^?#]+)%.[mM][dD](.*)$")
  if path and not path:match("^%a[%w+.-]*:") and not path:match("^//") then
    link.target = path .. ".html" .. suffix:gsub("#", "#post-", 1)
    return link
  end
end

-- Extract the title before Pandoc builds the section links for the sidebar.
function Pandoc(doc)
  local first = doc.blocks[1]
  if first and first.t == "Header" and first.level == 1 then
    doc.meta.title = pandoc.utils.stringify(first.content)
    doc.blocks:remove(1)
  end
  local categories = doc.meta.categories or doc.meta.category
  if categories then
    if pandoc.utils.type(categories) ~= "List" then categories = {categories} end
    local names = pandoc.List()
    for _, category in ipairs(categories) do names:insert(pandoc.utils.stringify(category)) end
    doc.meta.categories = pandoc.MetaList(names)
  end
  return doc
end
