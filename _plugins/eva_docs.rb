# Build the EVA sidebar, search index and redirects from the same published pages.
require "nokogiri"

module EvaDocs
  class Redirect < Jekyll::PageWithoutAFile
    def initialize(site, old_url, destination)
      super(site, site.source, File.dirname(old_url).delete_prefix("/"), File.basename(old_url))
      self.data = { "layout" => nil, "sitemap" => false, "permalink" => old_url }
      url = site.config.fetch("baseurl", "").to_s + destination
      self.content = <<~HTML
        <!doctype html><meta charset="utf-8"><title>EVA-Client</title>
        <link rel="canonical" href="#{url}"><meta http-equiv="refresh" content="0; url=#{url}">
        <a href="#{url}">EVA-Client</a>
        <script>location.replace(#{url.to_json} + location.search + location.hash)</script>
      HTML
    end
  end

  class Index < Jekyll::Generator
    def generate(site)
      data = site.data.fetch("eva")
      root = "/projects/eva-client/"
      data["topics"] = {}
      data["search"] = {}
      converter = site.find_converter_instance(Jekyll::Converters::Markdown)
      pages = site.pages.select { |page| page.data["layout"] == "eva" }
      %w[en zh].each do |language|
        articles = pages.select { |page| page.data["lang"] == language && page.data["kind"] == "article" }
        topics = articles.to_h { |page| [page.data.fetch("topic"), page] }
        order = data.fetch("navigation").flat_map { |group| group.fetch("topics") }
        raise "EVA #{language}: navigation and articles disagree" unless topics.keys.sort == order.sort
        guide = pages.find { |page| page.data["lang"] == language && page.data["kind"] == "guide" }
        entries = {}
        records = []
        ([guide] + order.map { |key| topics.fetch(key) }).each do |page|
          title = page.data.fetch("title")
          summary = page.data.fetch("summary")
          entry = { "title" => title, "url" => page.url, "summary" => summary }
          records << entry
          entries[page.data.fetch("topic", "guide")] = entry
          next if page == guide
          html = Nokogiri::HTML.fragment(converter.convert(page.content))
          html.css("svg, video, style, script").remove
          lead = html.element_children.take_while { |el| !%w[h2 h3].include?(el.name) }
          records[-1] = entry.merge("text" => ([summary] + lead.map(&:text)).join(" ").gsub(/\s+/, " ").strip)
          page.data["sections"] = html.css("h2[id], h3[id]").map do |heading|
            siblings = heading.xpath("following-sibling::*").take_while { |el| !%w[h2 h3].include?(el.name) }
            text = siblings.map(&:text).join(" ").gsub(/\s+/, " ").strip
            anchor = heading["id"]
            label = heading.text.strip
            records << { "title" => title, "heading" => label, "url" => page.url + "#" + anchor, "text" => text }
            { "id" => anchor, "title" => label, "level" => heading.name }
          end
        end
        keys = ["guide"] + order
        keys.each_with_index do |key, i|
          page = key == "guide" ? guide : topics.fetch(key)
          page.data["previous"] = entries[keys[i - 1]] if i.positive?
          page.data["following"] = entries[keys[i + 1]] if i + 1 < keys.length
        end
        data["topics"][language] = entries
        data["search"][language] = records
        suffix = language == "zh" ? ".zh" : ""
        articles.each do |page|
          old = root + "docs/" + page.data.fetch("topic") + suffix + ".html"
          site.pages << Redirect.new(site, old, page.url)
        end
      end
      site.pages << Redirect.new(site, root + "docs.html", root + "docs/")
      site.pages << Redirect.new(site, root + "index.zh.html", root + "zh/")
    end
  end
end
