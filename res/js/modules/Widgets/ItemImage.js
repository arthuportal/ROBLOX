Roblox.define('Widgets.ItemImage', [], function () {

    var config = {
        selector: '.roblox-item-image',
        endpoint: '/item-thumbnails?jsoncallback=?'
    };

    function parseParams(element) {
        var e = $(element);
        return {
            imageSize: e.attr('data-image-size') || 'large',
            noClick: typeof e.attr('data-no-click') !== 'undefined',
            noOverlays: typeof e.attr('data-no-overlays') !== 'undefined',
            assetId: e.attr('data-item-id') || 0
        };
    }

    function onload(img, data) {
        if (data.bcOverlayUrl != null) {
            var bcOverlay = $('<img>').attr('src', data.bcOverlayUrl).attr('alt', 'Builders Club').css('position', 'absolute').css('left', '0').css('bottom', '5px').attr('border', 0);
            img.after(bcOverlay);
        }

        if (data.transparentBackground === true) {
            img.addClass('checker-background-small');
        }

        if (data.limitedOverlayUrl != null) {
            var limitedOverlay = $('<img>').attr('alt', data.limitedAltText).css('position', 'absolute').css('left', '0').css('bottom', '5px').attr('border', 0);

            if (data.bcOverlayUrl != null) {
                if (data.imageSize == "small") {
                    limitedOverlay.load(function () {
                        limitedOverlay.css('left', 34);
                    });
                } else {
                    limitedOverlay.load(function () {
                        limitedOverlay.css('left', 46);
                    });
                }

            }

            limitedOverlay.attr('src', data.limitedOverlayUrl);
            img.after(limitedOverlay);
        }
        if (data.deadlineOverlayUrl != null) {
            var deadlineOverlay = $('<img>').attr('alt', 'Deadline').attr('border', 0);

            deadlineOverlay.attr('src', data.deadlineOverlayUrl);
            img.after(deadlineOverlay);
        }
        if (data.iosOverlayUrl != null) {
            var iosOverlay = $('<img>').attr('alt', 'iOS Only').attr('border', 0);

            iosOverlay.attr('src', data.iosOverlayUrl);
            img.after(iosOverlay);
        }
        else if (data.saleOverlayUrl != null) {
            var saleOverlayUrl = $('<img>').attr('alt', 'Sale').attr('border', 0);
            saleOverlayUrl.attr('src', data.saleOverlayUrl);
            img.after(saleOverlayUrl);
        } else if (data.newOverlayUrl != null) {
            var newOverlay = $('<img>').attr('alt', 'New').attr('border', 0);

            newOverlay.attr('src', data.newOverlayUrl);
            img.after(newOverlay);
        }
    }

    function load(elements, attempt) {
        if ($.type(elements) !== 'array')
            elements = [elements];

        while (elements.length > 0) {
            var chunk = elements.splice(0, 10);

            var i, params = [];
            for (i = 0; i < chunk.length; i++) {
                params.push(parseParams(chunk[i]));
            }

            $.getJSON(config.endpoint, { params: JSON.stringify(params) }, function (elements, params) {
                return function (results) {
                    var incompletes = [];
                    for (var i = 0; i < results.length; i++) {
                        var data = results[i];
                        if (data == null)
                            continue;

                        var element = elements[i];
                        var imageContainer = $(element);

                        var innerDiv = $('<div>').css('position', 'relative').css('overflow', 'hidden');
                        imageContainer.html(innerDiv);
                        imageContainer = innerDiv;

                        if (!params[i].noClick) {
                            var a = $('<a>').attr('href', data.url);
                            imageContainer.append(a);
                            imageContainer = a;
                        }

                        var img = $('<img>').attr('title', data.name).attr('alt', data.name).attr('border', 0).addClass('original-image modal-thumb');
                        img.load(function (innerDiv, element, img, data) {
                            return function () {
                                innerDiv.width(element.width);
                                innerDiv.height(element.height);

                                onload(img, data);
                            };
                        } (innerDiv, element, img, data));
                        imageContainer.append(img);
                        img.attr('src', data.thumbnailUrl);

                        if (!data.thumbnailFinal) {
                            incompletes.push(element);
                        }
                    }

                    attempt = attempt || 1;
                    if (attempt < 4)
                        window.setTimeout(function () { load(incompletes, attempt + 1); }, attempt * 2000);
                };
            } (chunk, params));
        }
    }

    function populate() {
        load($(config.selector + ":empty").toArray());
    }

    return {
        config: config,
        load: load,
        populate: populate
    };
});
