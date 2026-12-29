-- Keep links between local Markdown files usable in the published HTML.
function Link(link)
  local path, suffix = link.target:match("^([^?#]+)%.[mM][dD](.*)$")
  if path and not path:match("^%a[%w+.-]*:") and not path:match("^//") then
    link.target = path .. ".html" .. suffix:gsub("#", "#post-", 1)
    return link
  end
end
